// Dipanggil sekali saat server Next.js dinyalakan untuk memastikan env AI sudah siap.
// Peringatan ini hanya di terminal, tidak dikirim ke browser.
if (!process.env.GEMINI_API_KEY) {
  console.warn(
    "\n  ⚠  GEMINI_API_KEY belum diisi.\n" +
      "     Fitur generate akan membalas 503 sampai key diisi di .env.local.\n" +
      "     Ambil key di https://aistudio.google.com/apikey\n",
  );
}
