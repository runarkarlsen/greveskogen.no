/* =====================================================================
   CONFIG.JS – koblingen til databasen (Supabase)
   ---------------------------------------------------------------------
   Så lenge feltene er tomme, kjører siden i DEMOMODUS: alt virker, men
   kontoer og prosjekter lagres bare i nettleseren du sitter i.

   Når Supabase er satt opp (se README.md), limer du inn to verdier:
     url      Project URL,     f.eks. "https://abcdefgh.supabase.co"
              (IKKE adressen til kontrollpanelet, supabase.com/dashboard/...)
     nokkel   Publishable key, f.eks. "sb_publishable_..."

   Publishable key er laget for å ligge åpent på nettsider.
   Lim ALDRI inn "secret key" (sb_secret_...) her. Den går forbi alle reglene.
   ===================================================================== */
const CONFIG = {
  url: "https://ldfohqhxwwfqrbdrbytr.supabase.co",
  nokkel: "sb_publishable_MBc3sYVMTK70jOv5xGm4Og_xLIZGhiH"
};
