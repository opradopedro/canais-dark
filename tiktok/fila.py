"""Fila do TikTok: diz quais videos do YouTube ainda faltam postar no TikTok, com qual legenda.

Regras do Pedro:
- (13/11/2026) O TikTok acompanha o YouTube: video que entrou no ar no YouTube vai para o TikTok.
- (14/11/2026) So posta o video que esta PUBLICO no YouTube AGORA, e o MESMO arquivo (mesmo ID do YouTube).
  Nunca agenda com antecedencia na vidIQ (post agendado la nao pode ser cancelado: foi assim que o
  Wukong cartoon antigo CL042 saiu no TikTok em 14/11 depois de ter sido trocado pelo ilustrado).

Fonte da verdade = feed publico do canal no YouTube (feeds/videos.xml): so lista video publico.
Video privado, desagendado, substituido ou ainda agendado nao aparece la, entao nao vai para o TikTok.
O controle e pelo ID do video do YouTube (a "versao"): o cartoon e o ilustrado tem IDs diferentes.

Uso: python tiktok/fila.py                       -> JSON com o que postar AGORA (publicar na hora, sem publishAt)
     python tiktok/fila.py --marcar <youtubeId> <postId> <canal> [codigo] [<link do post no TikTok>]
     python tiktok/fila.py --ignorar <youtubeId> <canal> [motivo]           -> nunca postar esse video
     python tiktok/fila.py --reservar <youtubeId> <canal>   -> RESERVA no GitHub (push) ANTES de enviar; sai 2 se outra rodada pegou
     python tiktok/fila.py --liberar <youtubeId>            -> desfaz a reserva quando o envio falhou
     python tiktok/fila.py --forcar                         -> lista mesmo fora do horario da rotina (so execucao manual)
A postagem em si e feita pela rotina do Claude com a vidIQ (TIKTOK.md explica o passo a passo).
"""
import datetime as dt
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET

AQUI = os.path.dirname(os.path.abspath(__file__))
ESTADO = os.path.join(AQUI, "postados.json")
INICIO = dt.datetime(2026, 11, 13, 22, 0, tzinfo=dt.timezone.utc)  # o que ja estava no ar antes do TikTok nao vai

# canal -> canal do YouTube + conta do TikTok na vidIQ (platformAccountId). Signal Lost entra quando a conta existir.
CONTAS = {
    "hm": {"nome": "Hora Muerta", "yt": "UCiLd9rv-eC7-22CkPNMAF4A", "conta": "_000FBVWbbJdNMceopUD4slkvmLZlmLG8U3G",
           "tags": "#terror #historiasdeterror #leyendas #miedo #fyp"},
    "cl": {"nome": "Old Tales", "yt": "UCmpeyiBOctQZsuwQkATFM9w", "conta": "_000c1r5lizrOj4PxU5edauda4atRTSfCXOB",
           "tags": "#history #mythology #storytime #fyp"},
    "yb": {"nome": "So You Built It", "yt": "UC1ZjZVb5O-Bv_GXfukN3Tqw", "conta": "_000gO7yEeCRneJHtqZge5qXHTrBrOrGCaR0",
           "tags": "#engineering #howitworks #science #fyp"},
    # REGRA do Pedro (15/11): o Signal Lost so posta no TikTok os videos do motor NOVO (ilustrado).
    "sv": {"nome": "Signal Lost", "yt": "UC9gwQy8PJ5DA6Ii4ic8Pr-g", "conta": "_000YWmW5XJxNaQwk5spdhkLeeujRfv_CCJ4",
           "tags": "#horror #scarystories #survival #creepy #fyp", "so_visual": "ilustrado"},
}
DADOS = "https://opradopedro.github.io/canais-dark/dados.json"
RAIZ = os.path.dirname(AQUI)


_DADOS_CACHE = {}


def _dados():
    """dados.json do painel (baixado 1 vez por execucao). Levanta excecao se falhar."""
    if "d" not in _DADOS_CACHE:
        _DADOS_CACHE["d"] = json.load(urllib.request.urlopen(DADOS, timeout=60))
    return _DADOS_CACHE["d"]


def agendados_vencidos(cid, dias=3):
    """18/12: o feed do YouTube demora a listar o Short que acabou de sair do agendamento. Em 18/12 o SV064
    entrou no ar 00:00Z e nao estava no feed na rodada das 00:10Z: ficou 17 h fora do TikTok (e-mail do vigia).
    Aqui entram os videos que o painel mostra como AGENDADOS com hora de publicacao ja passada (ultimos <dias>).
    Continuam passando pela conferencia do oEmbed (so responde para video publico) antes de postar."""
    agora = dt.datetime.now(dt.timezone.utc)
    out = []
    try:
        dados = _dados()
    except Exception:
        return out
    for c in dados.get("canais", []):
        if c.get("id") != cid:
            continue
        for i in c.get("itens", []):
            m = re.search(r"(?:youtu\.be/|shorts/|v=)([\w-]{11})", i.get("youtube") or "")
            if not m or not i.get("publica_em"):
                continue
            try:
                quando = dt.datetime.fromisoformat(i["publica_em"].replace("Z", "+00:00"))
            except ValueError:
                continue
            if agora - dt.timedelta(days=dias) <= quando <= agora:
                out.append({"id": m.group(1), "titulo": i.get("titulo") or "", "publicado": quando})
    return out


def visuais(cid):
    """youtubeId -> "visual" do roteiro (dados.json do painel liga o video ao arquivo do roteiro)."""
    out = {}
    try:
        dados = _dados()
    except Exception as e:
        print("dados.json falhou (%s): canal com filtro de visual fica de fora nesta rodada" % e, file=sys.stderr)
        return out
    for c in dados["canais"]:
        if c["id"] != cid:
            continue
        for i in c["itens"]:
            m = re.search(r"(?:youtu\.be/|shorts/|v=)([\w-]{11})", i.get("youtube") or "")
            if not m or not i.get("arquivo"):
                continue
            arq = os.path.join(RAIZ, i["arquivo"])
            if not os.path.exists(arq):  # roteiro pode ter ido para arquivo/
                arq = os.path.join(RAIZ, os.path.dirname(os.path.dirname(i["arquivo"])), "arquivo", os.path.basename(i["arquivo"]))
            try:
                out[m.group(1)] = json.load(open(arq, encoding="utf-8")).get("visual")
            except Exception:
                pass
    return out
MAX_POR_RODADA = {"yb": 2}  # por conta, por execucao (o resto fica para a proxima). Padrao: 1
# 25/11: com fila atrasada (Short no ar ha mais de 8 h e fora do TikTok) a conta posta ate 3 por execucao,
# para o atraso sumir em 1 rodada em vez de arrastar dias (o vigia mandava e-mail enquanto a fila drenava).
MAX_ATRASADO = 3
ATRASO_H = 8

# 01/01/2027: quando o limite de uso do Claude zerou, QUATRO rodadas atrasadas (de 30-31/12) voltaram juntas
# as 19h04Z e postaram os mesmos videos 2-3 vezes no TikTok. Duas travas:
# 1) rodada fora do horario (retomada muito depois) nao lista nada;
# 2) cada video e RESERVADO no GitHub (push aceito) antes do envio: so uma rodada consegue a reserva.
HORARIOS_UTC = [(0, 10), (17, 10), (21, 10), (23, 10)]  # cron da rotina: 10 0,17,21,23 * * *
JANELA_MIN = 50  # a rodada so posta ate 50 min depois do seu horario
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015",
      "media": "http://search.yahoo.com/mrss/"}


def legenda(titulo, tags):
    t = " ".join(p for p in titulo.split() if p.lower() not in ("#shorts", "#short"))
    tem = {p.lower() for p in t.split() if p.startswith("#")}
    extra = [x for x in tags.split() if x.lower() not in tem]
    return (t + " " + " ".join(extra)).strip()[:2200]


def _token():
    import urllib.parse
    for k in ("YT_REFRESH_TOKEN_EN", "YT_REFRESH_TOKEN_ES"):
        if os.environ.get(k):
            dados = urllib.parse.urlencode({"client_id": os.environ["YT_CLIENT_ID"],
                                            "client_secret": os.environ["YT_CLIENT_SECRET"],
                                            "refresh_token": os.environ[k], "grant_type": "refresh_token"}).encode()
            return json.load(urllib.request.urlopen("https://oauth2.googleapis.com/token", dados, timeout=60))["access_token"]
    raise RuntimeError("sem token do YouTube para o plano B")


def publicos_api(canal_yt):
    """Plano B (15/11: feed do YouTube dando 404): API do YouTube, playlist de uploads, so status public."""
    tok = _token()
    def get(u):
        return json.load(urllib.request.urlopen(urllib.request.Request(
            "https://www.googleapis.com/youtube/v3/" + u, headers={"Authorization": "Bearer " + tok}), timeout=60))
    itens = get("playlistItems?part=contentDetails&maxResults=30&playlistId=UU" + canal_yt[2:])["items"]
    ids = ",".join(i["contentDetails"]["videoId"] for i in itens)
    out = []
    for v in get("videos?part=snippet,status&id=" + ids)["items"]:
        if v["status"]["privacyStatus"] != "public":
            continue
        out.append({"id": v["id"], "titulo": v["snippet"]["title"],
                    "publicado": dt.datetime.fromisoformat(v["snippet"]["publishedAt"].replace("Z", "+00:00"))})
    return sorted(out, key=lambda v: v["publicado"])


def publicos(canal_yt):
    """Videos PUBLICOS do canal agora: [{id, titulo, publicado}] do mais antigo para o mais novo."""
    try:
        return publicos_feed(canal_yt)
    except Exception as e:
        print("feed falhou (%s), usando a API do YouTube" % e, file=sys.stderr)
        return publicos_api(canal_yt)


def publicos_feed(canal_yt):
    url = "https://www.youtube.com/feeds/videos.xml?channel_id=" + canal_yt
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    raiz = ET.fromstring(urllib.request.urlopen(req, timeout=60).read())
    out = []
    for e in raiz.findall("a:entry", NS):
        out.append({"id": e.find("yt:videoId", NS).text, "titulo": e.find("a:title", NS).text or "",
                    "publicado": dt.datetime.fromisoformat(e.find("a:published", NS).text)})
    return sorted(out, key=lambda v: v["publicado"])


def ainda_publico(vid):
    """Segunda conferencia, na hora de postar: o oEmbed so responde para video publico."""
    try:
        u = "https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=" + vid
        r = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=30)
        return json.load(r)
    except Exception:
        return None


def e_short(vid):
    """24/11: o oEmbed passou a responder 200x113 (deitado) ate para Short, e a regra de 18/11 (pular video
    mais largo que alto) barrou TUDO de 18 a 24/11: TikTok 6 dias parado. Agora: youtube.com/shorts/<id> responde
    200 para Short e redireciona (303) para /watch quando e video normal (longo)."""
    class SemSeguir(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *a, **k):
            return None
    op = urllib.request.build_opener(SemSeguir)
    try:
        r = op.open(urllib.request.Request("https://www.youtube.com/shorts/" + vid,
                                           headers={"User-Agent": "Mozilla/5.0"}), timeout=30)
        return r.status == 200
    except urllib.error.HTTPError as e:
        if e.code in (301, 302, 303, 307, 308):
            return "/shorts/" in (e.headers.get("Location") or "")
        raise


def carregar():
    est = json.load(open(ESTADO, encoding="utf-8"))
    est.setdefault("ignorar_youtube", {})
    return est


def no_horario(agora=None):
    """True se agora esta dentro de JANELA_MIN minutos depois de um horario da rotina."""
    agora = agora or dt.datetime.now(dt.timezone.utc)
    for d in (0, 1):
        base = agora - dt.timedelta(days=d)
        for h, m in HORARIOS_UTC:
            t = base.replace(hour=h, minute=m, second=0, microsecond=0)
            if dt.timedelta(0) <= agora - t <= dt.timedelta(minutes=JANELA_MIN):
                return True
    return False


def fila(forcar=False):
    if not forcar and not no_horario():
        print("FORA DO HORARIO: rodada retomada longe do seu horario (%s UTC); nao posta nada. "
              "O atrasado sai na proxima rodada no horario." % dt.datetime.now(dt.timezone.utc).strftime("%H:%M"),
              file=sys.stderr)
        return []
    est = carregar()
    feitos = {p.get("youtube") for p in est["postados"].values() if p.get("youtube")}
    ign = set(est["ignorar_youtube"]) | set(est.get("reservas", {}))
    saida = []
    for cid, cfg in CONTAS.items():
        if not cfg.get("conta"):
            continue  # conta ainda nao ligada na vidIQ
        vis = visuais(cid) if cfg.get("so_visual") else None
        n = 0
        lista = publicos(cfg["yt"])
        no_feed = {v["id"] for v in lista}
        lista = sorted(lista + [v for v in agendados_vencidos(cid) if v["id"] not in no_feed],
                       key=lambda v: v["publicado"])
        for v in lista:
            if v["publicado"] < INICIO or v["id"] in feitos or v["id"] in ign:
                continue
            if vis is not None and vis.get(v["id"]) != cfg["so_visual"]:
                continue  # Signal Lost: video do motor antigo nao vai
            velho = dt.datetime.now(dt.timezone.utc) - v["publicado"] >= dt.timedelta(hours=ATRASO_H)
            if n >= (max(MAX_ATRASADO, MAX_POR_RODADA.get(cid, 1)) if velho else MAX_POR_RODADA.get(cid, 1)):
                break
            oe = ainda_publico(v["id"])
            if not oe:
                continue
            if not e_short(v["id"]):
                continue  # 18/11: longo do YouTube nao vai; TikTok ja recebe as partes verticais (Shorts)
            saida.append({"youtubeId": v["id"], "codigo": v["id"], "agora": True,  # compatibilidade: sempre na hora
                          "quando": dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat(), "canal": cid, "conta": cfg["conta"], "nome": cfg["nome"],
                          "youtube": "https://www.youtube.com/shorts/" + v["id"], "titulo": v["titulo"],
                          "legenda": legenda(v["titulo"], cfg["tags"]),
                          "no_youtube_desde": v["publicado"].isoformat()})
            n += 1
    return saida


def atrasados(horas=8):
    """Para o vigia: Shorts publicos no YouTube ha mais de <horas> que ainda nao foram para o TikTok."""
    est = carregar()
    feitos = {p.get("youtube") for p in est["postados"].values() if p.get("youtube")}
    ign = set(est["ignorar_youtube"])
    agora = dt.datetime.now(dt.timezone.utc)
    out = []
    for cid, cfg in CONTAS.items():
        if not cfg.get("conta"):
            continue
        vis = visuais(cid) if cfg.get("so_visual") else None
        for v in publicos(cfg["yt"]):
            if v["publicado"] < INICIO or v["id"] in feitos or v["id"] in ign:
                continue
            if agora - v["publicado"] < dt.timedelta(hours=horas):
                continue
            if vis is not None and vis.get(v["id"]) != cfg["so_visual"]:
                continue
            if not e_short(v["id"]):
                continue
            out.append({"canal": cid, "youtube": v["id"], "titulo": v["titulo"], "no_youtube_desde": v["publicado"].isoformat()})
    return out


def salvar(est):
    json.dump(est, open(ESTADO, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def marcar(vid, post_id, canal, cod=None, link=None):
    est = carregar()
    chave = cod or vid
    antes = est["postados"].get(chave) or {}
    est["postados"][chave] = {"postId": post_id, "youtube": vid, "canal": canal,
                              # se so esta completando o link depois, mantem a hora em que foi postado
                              "quando": antes.get("quando") if antes.get("postId") == post_id and antes.get("quando")
                              else dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat()}
    if link:  # postUrl do vidiq_social_post_status: o painel le as views do TikTok por ele
        est["postados"][chave]["tiktok"] = link
    est.get("reservas", {}).pop(vid, None)
    salvar(est)
    print("MARCADO", chave, vid)


def pendentes():
    """Posts enviados a vidIQ sem o link do TikTok gravado (o TikTok ainda processava quando a rotina acabou).
    A rotina chama vidiq_social_post_status (gratis) para cada um e completa com --marcar ... <postUrl>."""
    est = carregar()
    return [{"chave": k, "postId": p["postId"], "youtube": p.get("youtube"), "canal": p.get("canal")}
            for k, p in est["postados"].items() if p.get("postId") and p.get("youtube") and not p.get("tiktok")]


def ignorar(vid, canal, motivo=""):
    est = carregar()
    est["ignorar_youtube"][vid] = {"canal": canal, "motivo": motivo}
    salvar(est)
    print("IGNORADO", vid)


def _git(*a, env=None, entrada=None):
    r = subprocess.run(["git", "-C", RAIZ] + list(a), capture_output=True, text=True, env=env, input=entrada)
    if r.returncode:
        raise RuntimeError("git %s: %s" % (" ".join(a), r.stderr.strip()))
    return r.stdout.strip()


def _commit_remoto(muda, msg, tentativas=6):
    """Aplica muda(est) sobre o postados.json do origin/producao e da push direto (sem mexer na pasta de trabalho).
    muda devolve False para desistir. Push recusado (outra rodada enviou antes) = busca de novo e repete."""
    rel = os.path.relpath(ESTADO, RAIZ).replace(os.sep, "/")
    for _ in range(tentativas):
        _git("fetch", "-q", "origin", "producao")
        base = _git("rev-parse", "FETCH_HEAD")
        est = json.loads(_git("show", "%s:%s" % (base, rel)))
        est.setdefault("reservas", {})
        est.setdefault("ignorar_youtube", {})
        if muda(est) is False:
            return False
        blob = _git("hash-object", "-w", "--stdin",
                    entrada=json.dumps(est, ensure_ascii=False, indent=1))
        idx = tempfile.mktemp(prefix="fila-idx-")
        env = dict(os.environ, GIT_INDEX_FILE=idx)
        try:
            _git("read-tree", base, env=env)
            _git("update-index", "--cacheinfo", "100644,%s,%s" % (blob, rel), env=env)
            arvore = _git("write-tree", env=env)
        finally:
            if os.path.exists(idx):
                os.remove(idx)
        novo = _git("commit-tree", arvore, "-p", base, "-m", msg)
        r = subprocess.run(["git", "-C", RAIZ, "push", "-q", "origin", "%s:refs/heads/producao" % novo],
                           capture_output=True, text=True)
        if r.returncode == 0:
            # traz para a copia local (a reserva tem que valer tambem para o fila.py desta rodada)
            # postados.json sujo (ex.: --marcar local antes do --liberar) dava conflito no autostash e
            # ia para o GitHub com <<<<<<< (02/01/2027). Agora junta por campo em vez de deixar o git mesclar.
            local = None
            if _git("status", "--porcelain", "--", rel).strip():
                try:
                    local = json.load(open(ESTADO, encoding="utf-8"))
                except ValueError:
                    local = None
                _git("checkout", "--", rel)
            sub = subprocess.run(["git", "-C", RAIZ, "pull", "-q", "--rebase", "--autostash", "origin", "producao"],
                                 capture_output=True, text=True)
            if local is not None:
                atual = json.load(open(ESTADO, encoding="utf-8"))
                for k in ("postados", "ignorar_youtube"):
                    atual.setdefault(k, {}).update(local.get(k, {}))
                feitos = {p.get("youtube") for p in atual["postados"].values()}
                atual["reservas"] = {v: r for v, r in atual.get("reservas", {}).items() if v not in feitos}
                with open(ESTADO, "w", encoding="utf-8") as f:
                    json.dump(atual, f, ensure_ascii=False, indent=1)
            if sub.returncode:
                print("AVISO: push feito, mas a copia local nao atualizou: " + sub.stderr.strip(), file=sys.stderr)
            return True
    raise RuntimeError("nao consegui enviar a reserva depois de %d tentativas" % tentativas)


def reservar(vid, canal):
    quem = os.environ.get("CLAUDE_SESSION_ID") or os.uname().nodename

    def muda(est):
        feito = any(p.get("youtube") == vid for p in est["postados"].values())
        if feito or vid in est["reservas"] or vid in est["ignorar_youtube"]:
            return False
        est["reservas"][vid] = {"canal": canal, "quando": dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat(),
                                "rodada": quem}
    if _commit_remoto(muda, "tiktok: reserva %s (%s)" % (vid, canal)):
        print("RESERVADO", vid)
        return True
    print("OCUPADO %s: outra rodada ja reservou ou postou. NAO enviar." % vid)
    return False


def liberar(vid):
    def muda(est):
        if vid not in est["reservas"]:
            return False
        est["reservas"].pop(vid)
    print("LIBERADO" if _commit_remoto(muda, "tiktok: libera reserva %s" % vid) else "SEM RESERVA", vid)


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) == 5 and a[0] == "--marcar" and re.match(r"\d{4}-\d\d-\d\dT", a[3]):
        marcar(a[1], a[2], a[4])  # forma antiga: --marcar <codigo=youtubeId> <postId> <quando> <canal>
    elif len(a) >= 4 and a[0] == "--marcar":
        link = next((x for x in a[4:] if x.startswith("https://")), None)
        cod = next((x for x in a[4:] if not x.startswith("https://")), None)
        marcar(a[1], a[2], a[3], cod, link)
    elif a[:1] == ["--pendentes"]:
        print(json.dumps(pendentes(), ensure_ascii=False, indent=1))
    elif len(a) >= 3 and a[0] == "--ignorar":
        ignorar(a[1], a[2], " ".join(a[3:]))
    elif len(a) == 3 and a[0] == "--reservar":
        sys.exit(0 if reservar(a[1], a[2]) else 2)
    elif len(a) == 2 and a[0] == "--liberar":
        liberar(a[1])
    else:
        print(json.dumps(fila(forcar="--forcar" in a), ensure_ascii=False, indent=1))
