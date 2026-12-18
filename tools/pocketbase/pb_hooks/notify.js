// Yeni kayıtta yöneticiye e-posta (SMTP açıksa). SMTP yoksa sessizce geçer.
module.exports = {
  notify: (subject, lines) => {
    try {
      if (!$app.settings().smtp.enabled) return;
      const meta = $app.settings().meta;
      const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
      const html = "<h3>" + esc(subject) + "</h3><table>" + lines.map((l) => "<tr><td><b>" + esc(l[0]) + "</b></td><td>" + esc(l[1]) + "</td></tr>").join("") + "</table>" +
        '<p><a href="https://hafiz.ortakofis.org/yonetim/">Yönetim paneli</a></p>';
      const message = new MailerMessage({ from: { address: meta.senderAddress, name: meta.senderName || "Hafız Sarayı" }, to: [{ address: "izmgamestudios@gmail.com" }], subject: subject, html: html });
      $app.newMailClient().send(message);
    } catch (err) {
      $app.logger().warn("bildirim e-postası gönderilemedi", "error", String(err));
    }
  },
};
