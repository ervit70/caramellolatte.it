import React, { useState } from 'react';
import {
  Building2,
  CreditCard,
  Server,
  Download,
  Copy,
  Check,
  FileCode,
  ShieldCheck,
  ArrowRight,
  Mail,
  Database,
} from 'lucide-react';
import { StoreSettings } from '../types';
import { BrandLogo } from './BrandLogo';

interface ArubaAndPaymentsGuideProps {
  settings: StoreSettings;
  onOpenAdminSettings?: () => void;
}

export const ArubaAndPaymentsGuide: React.FC<ArubaAndPaymentsGuideProps> = ({
  settings,
  onOpenAdminSettings,
}) => {
  const [copiedPhp, setCopiedPhp] = useState(false);

  const arubaPhpBackendCode = `<?php
/**
 * api_aruba.php — Script PHP per Server Hosting Linux Aruba
 * Da caricare nella cartella public_html/ insieme ai file del sito.
 * Gestisce:
 * 1) Invio Newsletter con tutti gli iscritti nel campo CCN (BCC) tramite SMTP Aruba
 * 2) Salvataggio backup JSON sul server Aruba
 */
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$action = $_GET['action'] ?? '';
$dataFile = __DIR__ . '/database_negozio.json';

// 1. LETTURA DATI SALVATI SUL SERVER ARUBA
if ($action === 'load' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    if (file_exists($dataFile)) {
        echo file_get_contents($dataFile);
    } else {
        echo json_encode(["status" => "empty"]);
    }
    exit;
}

// 2. SALVATAGGIO DATI E PRODOTTI SUL SERVER ARUBA
if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $rawPayload = file_get_contents('php://input');
    file_put_contents($dataFile, $rawPayload);
    echo json_encode(["status" => "ok", "message" => "Archivio salvato su server Aruba"]);
    exit;
}

// 3. INVIO NEWSLETTER CONTEMPORANEA IN CAMPO CCN (BCC) SU ARUBA
if ($action === 'send_newsletter_bcc' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $sender = "${settings.arubaSmtpSenderEmail}";
    $subject = $input['subject'] ?? 'Novità da ${settings.storeName}';
    $messageBody = $input['body'] ?? '';
    $bccList = $input['bcc'] ?? ''; // Indirizzi separati da virgola

    $headers = "From: ${settings.storeName} <" . $sender . ">\\r\\n";
    $headers .= "Reply-To: " . $sender . "\\r\\n";
    $headers .= "Bcc: " . $bccList . "\\r\\n";
    $headers .= "MIME-Version: 1.0\\r\\n";
    $headers .= "Content-Type: text/plain; charset=UTF-8\\r\\n";

    $sent = mail($sender, $subject, $messageBody, $headers);
    echo json_encode(["status" => $sent ? "ok" : "error"]);
    exit;
}
?>`;

  const handleCopyPhp = () => {
    navigator.clipboard.writeText(arubaPhpBackendCode);
    setCopiedPhp(true);
    setTimeout(() => setCopiedPhp(false), 2500);
  };

  const handleDownloadPhpFile = () => {
    const blob = new Blob([arubaPhpBackendCode], {
      type: 'application/x-php;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'api_aruba.php';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">
      {/* Intro Header */}
      <div className="bg-white p-8 rounded-xl border border-[#F0D6DD] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <BrandLogo variant="banner" />
          <span className="text-xs text-[#655E57]">
            Documentazione Operativa per il Titolare & l’Amministratore
          </span>
        </div>
        <h1 className="font-serif-display text-3xl lg:text-4xl font-semibold text-[#1C1917]">
          Guida Passo-Passo: Accredito Soldi sul Conto Corrente & Messa Online
          su Server Aruba
        </h1>
        <p className="text-sm text-[#3F3A34] max-w-3xl leading-relaxed">
          Questa guida risponde in modo pratico e dettagliato alle due domande
          fondamentali: <strong>1)</strong> Cosa fare passo passo affinché, al
          momento dell’acquisto di creme, pastiglie o trucchi, i soldi entrino
          direttamente nel conto corrente bancario del titolare;{' '}
          <strong>2)</strong> Quale tecnologia utilizza questo sito e come
          spostarlo sul tuo spazio web <strong>Aruba</strong>.
        </p>
      </div>

      {/* SECTION 1: COME FAR ENTRARE I SOLDI SUL CONTO CORRENTE DEL TITOLARE */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#F0D6DD] pb-4">
          <div>
            <h2 className="font-serif-display text-2xl lg:text-3xl font-semibold text-[#1C1917]">
              Parte 1 — Come far entrare i soldi nel Conto Corrente del Titolare
            </h2>
            <p className="text-sm text-[#655E57] mt-1">
              Nessun sito web può prelevare direttamente i numeri della carta di
              credito senza un istituto bancario autorizzato (normativa PSD2
              Banca d’Italia). Ecco i 3 canali già predisposti nel carrello per
              far arrivare ogni euro sull’IBAN del titolare.
            </p>
          </div>
          {onOpenAdminSettings && (
            <button
              type="button"
              onClick={onOpenAdminSettings}
              className="px-4 py-2 rounded-lg bg-[#9E3B5A] text-white text-xs font-medium hover:bg-[#822D48] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              Configura IBAN e Pagamenti in Admin
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Canale A: Carte di Credito / PostePay / Apple Pay -> Bonifico automatico su IBAN */}
          <div className="bg-white p-6 rounded-xl border border-[#F0D6DD] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[#F9EBEF] flex items-center justify-center text-[#9E3B5A]">
                <CreditCard className="w-5 h-5" />
              </div>
              <div className="text-xs text-[#655E57]">
                Soluzione Principale Consigliata (Carte & PostePay)
              </div>
              <h3 className="font-serif-display text-xl font-semibold text-[#1C1917]">
                01. Stripe Italia o Nexi XPay (Accredito automatico su IBAN)
              </h3>
              <p className="text-xs text-[#3F3A34] leading-relaxed">
                Quando il cliente paga con Carta Visa, Mastercard, PostePay,
                Apple Pay o Google Pay, il gateway bancario incassa la somma e la
                <strong>
                  {' '}
                  bonifica automaticamente sul conto corrente IBAN del titolare
                </strong>
                .
              </p>
              <ol className="text-xs text-[#3F3A34] space-y-2 pt-2 border-t border-[#F0D6DD] list-decimal list-inside">
                <li>
                  Vai su <strong>stripe.com/it</strong> (nessun canone mensile,
                  si paga solo ~1,5% per transazione) oppure chiedi{' '}
                  <strong>Nexi XPay</strong> alla tua banca.
                </li>
                <li>
                  Registrati con i dati del titolare (Ditta Individuale /
                  Società, P.IVA, Documento d’identità).
                </li>
                <li>
                  Nella voce <strong>"Conti Bancari e Bonifici (Payouts)"</strong>{' '}
                  di Stripe, inserisci il codice <strong>IBAN</strong> del conto
                  corrente del titolare (attualmente impostato su:{' '}
                  <span className="font-mono-tabular">{settings.iban}</span>).
                </li>
                <li>
                  Imposta la frequenza dei bonifici su{' '}
                  <strong>Giornaliera Automatica</strong>: ogni vendita fatta
                  oggi sul sito viene versata automaticamente sul tuo conto
                  corrente.
                </li>
              </ol>
            </div>
            <div className="pt-3 border-t border-[#F0D6DD] text-xs text-[#9E3B5A] font-medium">
              Stato nel sito: Già integrato nel modulo di checkout
            </div>
          </div>

          {/* Canale B: Bonifico Bancario Diretto sull'IBAN */}
          <div className="bg-white p-6 rounded-xl border border-[#F0D6DD] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[#F9EBEF] flex items-center justify-center text-[#9E3B5A]">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="text-xs text-[#655E57]">
                Zero Commissioni Bancarie (100% dell’incasso)
              </div>
              <h3 className="font-serif-display text-xl font-semibold text-[#1C1917]">
                02. Bonifico Bancario Istantaneo o Ordinario su IBAN
              </h3>
              <p className="text-xs text-[#3F3A34] leading-relaxed">
                È il metodo più diretto in assoluto: il denaro passa dal conto
                del cliente al conto corrente del titolare senza alcun
                intermediario e senza commissioni.
              </p>
              <ol className="text-xs text-[#3F3A34] space-y-2 pt-2 border-t border-[#F0D6DD] list-decimal list-inside">
                <li>
                  Vai nell’<strong>Area Amministratore → Impostazioni IBAN</strong>{' '}
                  di questo sito.
                </li>
                <li>
                  Inserisci il nome dell’intestatario ({settings.bankAccountHolder}),
                  il nome della banca e il tuo codice <strong>IBAN</strong>.
                </li>
                <li>
                  Quando il cliente conferma l’ordine senza registrazione, il
                  sito gli mostra subito l’IBAN da copiare, l’importo esatto e
                  il numero d’ordine da mettere nella causale.
                </li>
                <li>
                  Con i bonifici istantanei (oggi gratuiti in tutta Europa), vedi
                  i soldi sul conto corrente in <strong>10 secondi</strong> e
                  puoi spedire subito la merce.
                </li>
              </ol>
            </div>
            <div className="pt-3 border-t border-[#F0D6DD] text-xs text-[#9E3B5A] font-medium">
              IBAN attuale: <span className="font-mono-tabular">{settings.iban}</span>
            </div>
          </div>

          {/* Canale C: PayPal Business & Contrassegno Corriere */}
          <div className="bg-white p-6 rounded-xl border border-[#F0D6DD] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[#F9EBEF] flex items-center justify-center text-[#9E3B5A]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="text-xs text-[#655E57]">
                Massima Fiducia per i Nuovi Clienti
              </div>
              <h3 className="font-serif-display text-xl font-semibold text-[#1C1917]">
                03. PayPal Business & Contrassegno alla Consegna
              </h3>
              <p className="text-xs text-[#3F3A34] leading-relaxed">
                Nel settore cosmesi, creme e integratori, molti clienti amano
                pagare con PayPal o in contanti alla consegna (Contrassegno).
              </p>
              <ol className="text-xs text-[#3F3A34] space-y-2 pt-2 border-t border-[#F0D6DD] list-decimal list-inside">
                <li>
                  <strong>Per PayPal:</strong> Apri un conto gratuito{' '}
                  <em>PayPal Business</em> su paypal.com/it e collega nella
                  sezione "Portafoglio" l’IBAN del conto corrente del titolare
                  per il trasferimento automatico dei fondi.
                </li>
                <li>
                  <strong>Per il Contrassegno:</strong> Quando prenoti il ritiro
                  con il corriere (es. BRT, GLS, SDA/Poste Crono o tramite
                  portali come Packlink / Paccofacile.it), spunta l’opzione{' '}
                  <em>"Contrassegno con rimessa su IBAN"</em>.
                </li>
                <li>
                  Il corriere ritira i contanti dal cliente alla consegna del
                  pacco e ti fa un bonifico sull’IBAN del titolare entro 5-7
                  giorni lavorativi.
                </li>
              </ol>
            </div>
            <div className="pt-3 border-t border-[#F0D6DD] text-xs text-[#9E3B5A] font-medium">
              Supplemento contrassegno configurabile (€{' '}
              {settings.cashOnDeliveryFee.toFixed(2)})
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: CHE TECNOLOGIA È USATA E COME METTERLO SU ARUBA */}
      <section className="space-y-6">
        <div className="border-b border-[#F0D6DD] pb-4">
          <h2 className="font-serif-display text-2xl lg:text-3xl font-semibold text-[#1C1917]">
            Parte 2 — Tecnologia Utilizzata & Guida al Trasferimento su Server
            Aruba
          </h2>
          <p className="text-sm text-[#655E57] mt-1">
            Spiegazione tecnica chiara per portare l’applicazione sul tuo
            dominio e spazio web Hosting Aruba.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Spiegazione Stack Tecnologico */}
          <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-[#F0D6DD] space-y-4">
            <div className="flex items-center gap-2.5 text-[#9E3B5A] font-semibold text-sm">
              <Server className="w-4 h-4" />
              Quale tecnologia usa questo sito?
            </div>

            <div className="space-y-3 text-xs text-[#3F3A34] leading-relaxed">
              <p>
                Il sito è stato realizzato con un’architettura moderna,
                velocissima e <strong>100% compatibile con qualsiasi Hosting Aruba</strong>{' '}
                (sia il piano base <em>Hosting Linux Aruba</em>, sia{' '}
                <em>Server Dedicato / VPS Aruba</em>):
              </p>
              <ul className="space-y-2.5 pt-2 border-t border-[#F0D6DD]">
                <li>
                  <strong>1. Frontend (Vetrina, Carrello & Pannello Admin):</strong>{' '}
                  Sviluppato in <strong>React 19 + TypeScript + Tailwind CSS</strong>{' '}
                  con bundler <strong>Vite</strong>. Quando esegui il comando{' '}
                  <code className="font-mono-tabular bg-[#F9EBEF] px-1.5 py-0.5 rounded">
                    npm run build
                  </code>
                  , il sistema genera una cartella chiamata{' '}
                  <code className="font-mono-tabular bg-[#F9EBEF] px-1.5 py-0.5 rounded">
                    dist/
                  </code>{' '}
                  contenente esclusivamente file standard{' '}
                  <strong>HTML5, CSS3 e JavaScript</strong> (`index.html` e
                  cartella `assets/`), che girano nativamente su qualunque
                  server web Apache/Nginx di Aruba senza bisogno di
                  configurazioni speciali.
                </li>
                <li>
                  <strong>2. Database & Backup Ibrido (JSON + MySQL Aruba):</strong>{' '}
                  Nel pannello amministratore trovi sia il pulsante per
                  scaricare il <strong>Backup Completo (.JSON)</strong>, sia il
                  generatore automatico del file <strong>.SQL per MySQL</strong>{' '}
                  pronto da importare nel pannello{' '}
                  <code className="font-mono-tabular bg-[#F9EBEF] px-1.5 py-0.5 rounded">
                    mysql.aruba.it (phpMyAdmin)
                  </code>
                  .
                </li>
                <li>
                  <strong>3. Script PHP per Hosting Linux Aruba (`api_aruba.php`):</strong>{' '}
                  I server Hosting Linux di Aruba supportano nativamente{' '}
                  <strong>PHP 8+</strong> e la funzione mail SMTP di Aruba. Qui
                  accanto trovi lo script `api_aruba.php` già pronto da
                  scaricare e mettere nella cartella `public_html` di Aruba per
                  salvare i dati sul server e spedire le newsletter in{' '}
                  <strong>CCN (BCC)</strong> tramite la tua casella email Aruba!
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-lg bg-[#F9EBEF] border border-[#F0D6DD] space-y-2 text-xs">
              <p className="font-semibold text-[#1C1917]">
                I 4 Passi per pubblicare su Aruba:
              </p>
              <ol className="list-decimal list-inside space-y-1 text-[#3F3A34]">
                <li>
                  Acquista su Aruba un piano <strong>Hosting Linux</strong> (o
                  Hosting Linux + MySQL) con il tuo dominio (es.{' '}
                  <em>www.tuacosmesi.it</em>).
                </li>
                <li>
                  Apri il <strong>File Manager Aruba</strong> (da{' '}
                  <em>admin.aruba.it</em>) o usa <strong>FileZilla (FTP)</strong>.
                </li>
                <li>
                  Carica nella cartella principale{' '}
                  <code className="font-mono-tabular">public_html/</code> i file
                  compilati del sito (`index.html`, `assets/`) e il file{' '}
                  <code className="font-mono-tabular">api_aruba.php</code> qui a
                  fianco.
                </li>
                <li>
                  Dall’Area Admin del sito puoi fare backup/ripristino in ogni
                  momento e inviare le newsletter in CCN.
                </li>
              </ol>
            </div>
          </div>

          {/* Codice PHP pronto da scaricare per Aruba */}
          <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-[#F0D6DD] flex flex-col justify-between space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0D6DD] pb-3">
              <div>
                <h3 className="font-serif-display text-xl font-semibold text-[#1C1917] flex items-center gap-2">
                  <FileCode className="w-5 h-5 text-[#9E3B5A]" />
                  Script Server Aruba Pronto (`api_aruba.php`)
                </h3>
                <p className="text-xs text-[#655E57]">
                  Gestisce salvataggio archivio sul server Linux Aruba e invio
                  email Newsletter simultaneo con campo CCN (BCC).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyPhp}
                  className="px-3 py-1.5 rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] hover:bg-[#F9EBEF] text-xs font-medium text-[#1C1917] flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedPhp ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#9E3B5A]" />
                      Codice Copiato
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copia Codice PHP
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPhpFile}
                  className="px-3 py-1.5 rounded-lg bg-[#9E3B5A] hover:bg-[#822D48] text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Scarica api_aruba.php
                </button>
              </div>
            </div>

            <pre className="bg-[#1C1917] text-[#F9EBEF] p-4 rounded-lg text-xs font-mono-tabular overflow-x-auto max-h-96 leading-relaxed">
              <code>{arubaPhpBackendCode}</code>
            </pre>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-[#3F3A34]">
              <div className="p-3 rounded-lg bg-[#FDF6F7] border border-[#F0D6DD] flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#9E3B5A] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#1C1917]">
                    Invio Newsletter in CCN su Aruba:
                  </strong>{' '}
                  Usa l’intestazione standard{' '}
                  <code className="font-mono-tabular">Bcc:</code> così ogni
                  iscritto riceve la mail senza vedere gli indirizzi degli altri.
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#FDF6F7] border border-[#F0D6DD] flex items-start gap-2.5">
                <Database className="w-4 h-4 text-[#9E3B5A] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#1C1917]">
                    Esportazione MySQL phpMyAdmin:
                  </strong>{' '}
                  Nella scheda <em>Backup & Database</em> dell’Area Admin puoi
                  scaricare in ogni istante il file <code>.sql</code> aggiornato.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
