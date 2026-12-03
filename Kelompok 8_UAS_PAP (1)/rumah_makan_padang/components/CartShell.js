const SHELL = `
<dialog id="cart-dialog" class="cart" aria-labelledby="cart-title">
  <div class="cart-panel">
    <header class="cart-head">
      <div>
        <p class="kicker">Pesanan Anda</p>
        <h2 id="cart-title">Keranjang</h2>
      </div>
      <button type="button" class="cart-close" data-close-cart aria-label="Tutup keranjang">✕</button>
    </header>

    <form id="cart-form" class="cart-form" novalidate>
      <div class="cart-scroll">
        <div id="cart-empty" class="cart-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>
          <p><strong>Keranjang masih kosong</strong></p>
          <p>Pilih menu favoritmu dulu, lalu tekan “+ Tambah”.</p>
          <a class="btn btn-gold" href="/#menu" data-close-cart>Lihat Menu</a>
        </div>

        <ul id="cart-items" class="cart-items"></ul>

        <div id="cart-fields" class="cart-fields" hidden>
          <h3>Data Pemesan</h3>
          <div class="field">
            <label for="cart-nama">Nama</label>
            <input type="text" id="cart-nama" name="nama" placeholder="Nama lengkap" autocomplete="name" required>
          </div>
          <div class="field">
            <label for="cart-telepon">Nomor Telepon</label>
            <input type="tel" id="cart-telepon" name="telepon" placeholder="08xxxxxxxxxx" inputmode="tel" autocomplete="tel" required>
          </div>
          <div class="field">
            <label for="cart-catatan">Catatan Pesanan</label>
            <textarea id="cart-catatan" name="catatan" rows="3" placeholder="Contoh: tambah sambal, tanpa bawang, atau permintaan lainnya."></textarea>
          </div>
        </div>
      </div>

      <div class="cart-foot" id="cart-foot" hidden>
        <p id="cart-error" class="cart-error" role="alert"></p>
        <div class="cart-total"><span>Total</span><strong id="cart-total">Rp0</strong></div>
        <button type="submit" class="btn btn-primary" id="cart-submit">Kirim Pesanan</button>
      </div>
    </form>

    <div id="cart-done" class="cart-done" hidden>
      <div class="cart-scroll">
        <div class="done-badge" aria-hidden="true">✓</div>
        <h2 tabindex="-1">Pesanan terkirim</h2>
        <p>Terima kasih, <strong id="done-name"></strong>. Pesanan Anda sudah kami terima.</p>
        <ul id="done-items" class="done-items"></ul>
        <div class="cart-total"><span>Total</span><strong id="done-total"></strong></div>
      </div>
      <div class="cart-foot">
        <a class="btn btn-primary" href="/contact">Lanjut ke Kontak</a>
        <button type="button" class="btn btn-outline" data-close-cart>Tutup</button>
      </div>
    </div>
  </div>
</dialog>
<div id="cart-toast" class="cart-toast" role="status" aria-live="polite"></div>
`;

export default function CartShell() {
  return <div id="cart-root" dangerouslySetInnerHTML={{ __html: SHELL }} />;
}
