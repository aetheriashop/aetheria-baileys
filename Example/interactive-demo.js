/**
 * Demo interaktif: reply buttons, URL button, list menu, dan carousel ("page").
 *
 * Cara pakai:
 *   node Example/interactive-demo.js
 *
 * Mode build-only (default, tanpa koneksi WA):
 *   - Menggenerate payload protobuf untuk tiap tipe pesan dan menampilkannya.
 *   - Berguna untuk memverifikasi shape payload tanpa akun test.
 *
 * Mode live (butuh socket yang sudah connect):
 *   - Set lingkungan: RISA_TEST_JID=<nomor@s.whatsapp.net>
 *   - Script akan connect, kirim semua contoh, lalu disconnect.
 *
 * Fitur experimental: hasil render tergantung versi klien WhatsApp & gate server.
 */

import makeWASocket, {
  Button,
  Carousel,
  sendReplyButtons,
  sendUrlButton,
  buildListMessage,
  prepareWAMessageMedia,
} from "../lib/index.js";

const targetJid = process.env.RISA_TEST_JID || null;

async function buildOnly() {
  console.log("=== MODE BUILD-ONLY: generate payload tanpa kirim ===\n");

  // 1. Reply buttons (quick_reply) via class Button
  const replyBtn = new Button(null);
  replyBtn
    .setTitle("Menu")
    .setBody("Pilih salah satu aksi:")
    .addReply("Status", "cmd_status")
    .addReply("Kirim", "cmd_kirim")
    .addReply("Batal", "cmd_batal");
  const replyMsg = replyBtn.build({ platform: "web" });
  console.log("1) Reply buttons payload:");
  console.log(JSON.stringify(replyMsg, null, 2));

  // 2. URL button via sendUrlButton shape
  const urlBtn = new Button(null);
  urlBtn
    .setBody("Lihat katalog kami")
    .addUrl("Buka Link", "https://example.com");
  const urlMsg = urlBtn.build({ platform: "web" });
  console.log("\n2) URL button payload:");
  console.log(JSON.stringify(urlMsg, null, 2));

  // 3. List menu (single-select)
  const listMsg = buildListMessage({
    text: "Pilih menu dari daftar:",
    buttonText: "Lihat",
    title: "Menu",
    sections: [
      {
        title: "Kelola",
        rows: [
          { id: "menu_1", title: "Lihat Produk" },
          { id: "menu_2", title: "Cek Order" },
          { id: "menu_3", title: "Bantuan" },
        ],
      },
    ],
  });
  console.log("\n3) List menu payload:");
  console.log(JSON.stringify(listMsg, null, 2));

  // 4. Carousel ("page") — butuh prepared media
  const imageBuffer = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNoYmDkAAFQTkEGAG6ZB0EAAAAASUVORK5CYII=",
    "base64",
  ); // 1x1 PNG
  const { imageMessage } = await prepareWAMessageMedia(
    { image: imageBuffer },
    { upload: async () => ({}) },
  );

  const carousel = new Carousel(null);
  carousel.setBody("Geser untuk melihat halaman:");
  carousel.addCard({
    header: { imageMessage },
    body: { text: "Halaman 1" },
  });
  carousel.addCard({
    header: { imageMessage },
    body: { text: "Halaman 2" },
  });
  const carouselMsg = carousel.build();
  console.log("\n4) Carousel payload:");
  console.log(JSON.stringify(carouselMsg, null, 2).slice(0, 1500));
  console.log("... (payload carousel dipotong untuk display)");
}

async function live() {
  if (!targetJid) {
    console.error(
      "Riset target JID lewat env: RISA_TEST_JID=628xxx@s.whatsapp.net",
    );
    process.exit(1);
  }

  const sock = makeWASocket({ printQRInTerminal: true });
  await new Promise((resolve) => {
    sock.ev.on("connection.update", ({ connection }) => {
      if (connection === "open") resolve();
    });
    setTimeout(() => {
      console.error("Timeout menunggu koneksi. Jalankan mode build-only saja?");
      process.exit(1);
    }, 120_000);
  });

  console.log(`\n=== MODE LIVE: kirim ke ${targetJid} ===\n`);

  // Reply buttons
  await sendReplyButtons(sock, targetJid, {
    text: "Pilih salah satu aksi:",
    buttons: [
      { id: "cmd_status", displayText: "Status" },
      { id: "cmd_kirim", displayText: "Kirim" },
    ],
  });
  console.log("-> reply buttons terkirim");

  // URL button
  await sendUrlButton(sock, targetJid, {
    text: "Lihat katalog kami",
    displayText: "Buka Link",
    url: "https://example.com",
  });
  console.log("-> URL button terkirim");

  // List menu
  const listMsg = buildListMessage({
    text: "Pilih menu dari daftar:",
    buttonText: "Lihat",
    sections: [
      {
        title: "Kelola",
        rows: [
          { id: "menu_1", title: "Lihat Produk" },
          { id: "menu_2", title: "Cek Order" },
        ],
      },
    ],
  });
  await sock.sendMessage(targetJid, { listMessage: listMsg.listMessage });
  console.log("-> list menu terkirim");

  // Carousel
  const imageBuffer = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNoYmDkAAFQTkEGAG6ZB0EAAAAASUVORK5CYII=",
    "base64",
  );
  const { imageMessage } = await prepareWAMessageMedia(
    { image: imageBuffer },
    { upload: sock.waUploadToServer },
  );

  const carousel = new Carousel(sock);
  carousel.setBody("Geser untuk melihat halaman:");
  carousel.addCard({ header: { imageMessage }, body: { text: "Halaman 1" } });
  carousel.addCard({ header: { imageMessage }, body: { text: "Halaman 2" } });
  await carousel.send(targetJid);
  console.log("-> carousel terkirim");

  await sock.end();
  process.exit(0);
}

if (targetJid) {
  await live();
} else {
  await buildOnly();
}
