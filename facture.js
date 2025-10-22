const PDFDocument = require('pdfkit');
const fs = require('fs');

function creerFacturePDF({ chemin, facture }) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const stream = fs.createWriteStream(chemin);
      doc.pipe(stream);

      // En-tête
      doc.fontSize(20).text('Facture', { align: 'right' });
      doc.moveDown();
      doc.fontSize(12).text(`Facture #: ${facture.id}`);
      doc.text(`Date: ${facture.date}`);
      doc.moveDown();

      // From (Looping Services)
      doc.fontSize(14).text('Looping Services — Facturation Discord');
      doc.fontSize(11).text('Adresse : (Ajouter adresse si besoin)');
      doc.moveDown();

      // To (Client)
      doc.fontSize(12).text(`Facturé à : ${facture.client}`);
      doc.moveDown();

      // Détails
      doc.fontSize(12).text('Détails :');
      doc.fontSize(11).text(`${facture.produit}`);
      doc.moveDown();

      doc.fontSize(12).text(`Montant : ${facture.montant}`);
      doc.moveDown();

      // Footer
      doc.moveDown();
      doc.fontSize(10).text('Merci pour votre commande.', { align: 'center' });

      doc.end();
      stream.on('finish', () => resolve());
      stream.on('error', reject);
    } catch (e) {
      reject(e);
    }
  });
}

module.exports = { creerFacturePDF };
