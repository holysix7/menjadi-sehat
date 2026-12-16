// Memasang tampilan terang/malam sebelum halaman digambar, supaya tidak silau sesaat di malam hari.
// Aturannya harus sama dengan applyTheme() di app/lib/theme/theme.ts.
(() => {
  let choice = null;
  try {
    choice = localStorage.getItem("menjadi-sehat:tema");
  } catch {}
  const hour = new Date().getHours();
  const auto = hour >= 5 && hour < 18 ? "terang" : "malam";
  document.documentElement.dataset.theme = choice === "terang" || choice === "malam" ? choice : auto;
})();
