// Fonction Edge « phishing-clic » : enregistre UN clic de la page de sensibilisation.
//
// Appelée par la page (navigator.sendBeacon) quand un collaborateur ouvre le lien piège.
// Elle ne reçoit QUE le code de service (ex. "COMPTA"), jamais un nom. Elle ne lit, ne
// stocke et ne renvoie aucune donnée nominative : pas d'IP, pas de user-agent, pas de cookie.
//
// Contrat :
//   POST  corps = {"s":"COMPTA"}   (Content-Type text/plain, pour éviter le préflight CORS)
//     -> 204  (toujours, même si le corps est vide : la page ne lit pas la réponse)
//   OPTIONS -> 204 (préflight du chemin de secours fetch)
//
// Déploiement (IMPORTANT) : publier SANS vérification de jeton, car les destinataires
// ne sont pas connectés au portail :
//     supabase functions deploy phishing-clic --no-verify-jwt
//
// Secrets : SUPABASE_URL et SUPABASE_ANON_KEY sont fournies par l'environnement.
// Facultatif : PH_ALLOWED_ORIGIN = origine(s) de la page, séparées par des virgules
//              (par défaut https://hympyr-energies.github.io).

const ORIGINE_DEFAUT = "https://hympyr-energies.github.io";
const ORIGINES = new Set([
  ORIGINE_DEFAUT,
  ...(Deno.env.get("PH_ALLOWED_ORIGIN") ?? "")
    .split(",").map((o) => o.trim().replace(/\/$/, "")).filter(Boolean),
]);

const ENV = {
  url: (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/$/, ""),
  anon: Deno.env.get("SUPABASE_ANON_KEY") ?? "",
};

function entetes(req: Request): HeadersInit {
  const o = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGINES.has(o) ? o : ORIGINE_DEFAUT,
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
    "Cache-Control": "no-store",
  };
}

Deno.serve(async (req) => {
  const cors = entetes(req);

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors });
  }
  if (req.method !== "POST") {
    return new Response(null, { status: 204, headers: cors });
  }

  // On répond toujours 204 : la mesure ne doit jamais bloquer ni révéler quoi que ce soit.
  try {
    const brut = await req.text();
    let service = "INCONNU";
    try {
      const j = JSON.parse(brut || "{}");
      if (typeof j.s === "string") service = j.s;
    } catch {
      // corps non-JSON : on ignore, le service reste INCONNU
    }

    if (ENV.url && ENV.anon) {
      // Appel de la fonction SQL SECURITY DEFINER (voir sql/47_phishing_clics.sql)
      await fetch(`${ENV.url}/rest/v1/rpc/phishing_enregistrer_clic`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": ENV.anon,
          "Authorization": `Bearer ${ENV.anon}`,
        },
        body: JSON.stringify({ p_service: service }),
      });
    }
  } catch {
    // on avale toute erreur : rien ne doit remonter côté destinataire
  }

  return new Response(null, { status: 204, headers: cors });
});
