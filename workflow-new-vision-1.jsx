import { useState } from "react";

const workflows = [
  {
    id: 1,
    name: "🎉 Vente Réussie",
    trigger: "successful.sale",
    triggerLabel: "Achat confirmé",
    color: "#00E5A0",
    dark: "#00b37d",
    steps: [
      {
        icon: "📧",
        title: "Email de bienvenue",
        desc: "Envoyer un email personnalisé avec le lien de téléchargement du guide PDF et les instructions post-achat.",
        delay: "Immédiat",
        tool: "Gmail / SMTP",
      },
      {
        icon: "📱",
        title: "Notification WhatsApp",
        desc: "Envoyer un message WhatsApp automatique avec le récapitulatif de la commande et un lien de support.",
        delay: "2 minutes",
        tool: "WhatsApp Business API",
      },
      {
        icon: "📊",
        title: "Ajout CRM",
        desc: "Enregistrer le client dans une feuille Google Sheets avec : nom, email, date, montant, produit.",
        delay: "5 minutes",
        tool: "Google Sheets",
      },
      {
        icon: "⭐",
        title: "Demande d'avis",
        desc: "Envoyer un email 48h après l'achat pour demander un témoignage ou un avis sur le guide.",
        delay: "48 heures",
        tool: "Gmail / SMTP",
      },
    ],
    code: `// Workflow : Vente Réussie
app.post('/webhooks/chariow', express.json(), async (req, res) => {
  res.status(200).send('OK'); // Répondre immédiatement

  const { event, sale, customer, product } = req.body;

  if (event === 'successful.sale') {
    // 1. Email de bienvenue immédiat
    await sendWelcomeEmail({
      to: customer.email,
      name: customer.first_name,
      product: product.name,
      downloadLink: sale.id, // Chariow génère le lien
    });

    // 2. Notification WhatsApp (2 min)
    setTimeout(async () => {
      await sendWhatsApp({
        phone: customer.phone,
        message: \`Bonjour \${customer.first_name} ! Votre guide est prêt 🎉\`
      });
    }, 2 * 60 * 1000);

    // 3. Ajout dans Google Sheets (5 min)
    setTimeout(async () => {
      await addToGoogleSheets({
        name: customer.name,
        email: customer.email,
        amount: sale.amount.formatted,
        product: product.name,
        date: new Date().toISOString(),
      });
    }, 5 * 60 * 1000);

    // 4. Email avis (48h)
    scheduleEmail({
      to: customer.email,
      template: 'review_request',
      delay: 48 * 60 * 60 * 1000,
    });
  }
});`,
  },
  {
    id: 2,
    name: "🛒 Panier Abandonné",
    trigger: "abandoned.sale",
    triggerLabel: "Achat abandonné",
    color: "#FF6B35",
    dark: "#cc4e1a",
    steps: [
      {
        icon: "⏰",
        title: "Email de rappel #1",
        desc: "Rappeler au prospect qu'il a laissé le guide dans son panier. Inclure un lien direct vers le checkout.",
        delay: "1 heure",
        tool: "Gmail / SMTP",
      },
      {
        icon: "🎁",
        title: "Email avec offre urgente",
        desc: "Envoyer un code promo de -10% valable 24h pour inciter à finaliser l'achat.",
        delay: "24 heures",
        tool: "Gmail + Chariow Discount API",
      },
      {
        icon: "📌",
        title: "Dernier rappel",
        desc: "Message final : 'C'est votre dernière chance'. Mettre en avant les bénéfices clés du guide.",
        delay: "72 heures",
        tool: "Gmail / SMTP",
      },
    ],
    code: `// Workflow : Panier Abandonné
if (event === 'abandoned.sale') {
  const checkoutUrl = \`https://vqorpuvx.mychariow.shop/p/guidedigitalholding\`;

  // Rappel 1h
  scheduleEmail({
    to: customer.email,
    subject: '⚠️ Vous avez oublié quelque chose...',
    body: \`Bonjour \${customer.first_name},\n\nVotre Guide Digital Holding vous attend !\n\n➡️ \${checkoutUrl}\`,
    delay: 1 * 60 * 60 * 1000,
  });

  // Offre promo 24h
  scheduleEmail({
    to: customer.email,
    subject: '🎁 -10% pour vous, offre expire ce soir !',
    body: \`Utilisez le code BIENVENUE10 pour 10% de réduction.\`,
    delay: 24 * 60 * 60 * 1000,
  });

  // Dernier rappel 72h
  scheduleEmail({
    to: customer.email,
    subject: '⏳ Dernière chance – Guide Digital Holding',
    body: \`Plus de 2000 personnes ont déjà changé leur vie grâce à ce guide.\`,
    delay: 72 * 60 * 60 * 1000,
  });
}`,
  },
  {
    id: 3,
    name: "🤝 Nouvel Affilié",
    trigger: "affiliate.joined",
    triggerLabel: "Affilié rejoint",
    color: "#A78BFA",
    dark: "#7c3aed",
    steps: [
      {
        icon: "📬",
        title: "Email de bienvenue affilié",
        desc: "Envoyer un kit complet : lien affilié, commission (30%), conseils pour promouvoir le guide.",
        delay: "Immédiat",
        tool: "Gmail / SMTP",
      },
      {
        icon: "🎓",
        title: "Accès gratuit au guide",
        desc: "Offrir l'accès au guide PDF automatiquement pour que l'affilié puisse le tester et le recommander.",
        delay: "5 minutes",
        tool: "Chariow API",
      },
      {
        icon: "📣",
        title: "Kit de partage",
        desc: "Envoyer des visuels prêts à poster sur les réseaux sociaux + textes de vente clés-en-main.",
        delay: "30 minutes",
        tool: "Google Drive / Email",
      },
    ],
    code: `// Workflow : Nouvel Affilié
if (event === 'affiliate.joined') {
  const { affiliate } = req.body;

  // 1. Email de bienvenue immédiat
  await sendEmail({
    to: affiliate.account.email,
    subject: '🎉 Bienvenue dans le programme New Vision !',
    body: \`Bonjour \${affiliate.account.first_name} !

Voici votre lien affilié :
https://vqorpuvx.mychariow.shop?ref=\${affiliate.account.code}

💰 Commission : 30% par vente
📊 Tableau de bord : https://chariow.com/dashboard
\`,
  });

  // 2. Accès guide gratuit (5 min)
  setTimeout(async () => {
    await grantFreeAccess({
      email: affiliate.account.email,
      product_id: 'prd_27z16e',
    });
  }, 5 * 60 * 1000);

  // 3. Kit de partage (30 min)
  setTimeout(async () => {
    await sendAffiliateKit({
      to: affiliate.account.email,
      kitUrl: 'https://drive.google.com/votre-kit-affilié',
    });
  }, 30 * 60 * 1000);
}`,
  },
];

const setupSteps = [
  {
    n: "01",
    title: "Déployer le serveur webhook",
    desc: "Hébergez le code Node.js sur Railway, Render, ou Vercel (gratuit). Obtenez une URL HTTPS publique.",
    badge: "Technique",
    color: "#00E5A0",
  },
  {
    n: "02",
    title: "Créer le Pulse dans Chariow",
    desc: "Allez dans Boutique → Automation → Pulses → Ajouter un Pulse. Collez votre URL webhook et sélectionnez les 3 événements.",
    badge: "Chariow Dashboard",
    color: "#A78BFA",
  },
  {
    n: "03",
    title: "Connecter Gmail / WhatsApp",
    desc: "Configurez un compte Gmail dédié (ex: noreply@newvision.cd) et WhatsApp Business avec l'API Meta.",
    badge: "Intégrations",
    color: "#FF6B35",
  },
  {
    n: "04",
    title: "Tester avec Send Test Event",
    desc: "Dans Chariow → Pulses → votre Pulse → 'Send Test Event'. Vérifiez que chaque action se déclenche correctement.",
    badge: "Test",
    color: "#FBBF24",
  },
];

export default function WorkflowDashboard() {
  const [activeWorkflow, setActiveWorkflow] = useState(0);
  const [showCode, setShowCode] = useState(false);
  const [activeStep, setActiveStep] = useState(null);

  const wf = workflows[activeWorkflow];

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0A0A0F",
      color: "#E8E8F0",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      padding: "32px 20px",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
        .tab-btn { transition: all 0.2s ease; cursor: pointer; border: none; }
        .tab-btn:hover { opacity: 0.9; transform: translateY(-1px); }
        .step-card { transition: all 0.25s ease; cursor: pointer; }
        .step-card:hover { transform: translateX(4px); }
        .toggle-btn { transition: all 0.2s ease; cursor: pointer; }
        .toggle-btn:hover { opacity: 0.85; }
        .setup-card { transition: all 0.2s ease; }
        .setup-card:hover { transform: translateY(-2px); }
        pre { white-space: pre-wrap; word-break: break-all; }
        .pulse-dot {
          width: 8px; height: 8px; border-radius: 50%;
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.3); }
        }
        .arrow { animation: bounce 1.5s infinite; }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(4px); }
        }
      `}</style>

      {/* Header */}
      <div style={{ maxWidth: 860, margin: "0 auto 40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{
            background: "linear-gradient(135deg, #00E5A0, #A78BFA)",
            borderRadius: 10, padding: "8px 14px",
            fontSize: 13, fontWeight: 600, color: "#000",
          }}>NEW VISION</div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div className="pulse-dot" style={{ background: "#00E5A0" }} />
            <span style={{ fontSize: 12, color: "#666" }}>3 workflows actifs</span>
          </div>
        </div>
        <h1 style={{
          fontSize: "clamp(26px, 5vw, 38px)",
          fontWeight: 700, lineHeight: 1.1,
          background: "linear-gradient(135deg, #fff 40%, #666)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          marginBottom: 8,
        }}>
          Système d'automatisation
        </h1>
        <p style={{ color: "#555", fontSize: 14, lineHeight: 1.6 }}>
          3 workflows Chariow Pulse prêts à déployer pour votre boutique Guide Digital Holding
        </p>
      </div>

      <div style={{ maxWidth: 860, margin: "0 auto" }}>

        {/* Workflow Tabs */}
        <div style={{ display: "flex", gap: 10, marginBottom: 24, flexWrap: "wrap" }}>
          {workflows.map((w, i) => (
            <button
              key={w.id}
              className="tab-btn"
              onClick={() => { setActiveWorkflow(i); setShowCode(false); setActiveStep(null); }}
              style={{
                padding: "10px 18px",
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 600,
                background: activeWorkflow === i ? wf.color : "#141418",
                color: activeWorkflow === i ? "#000" : "#888",
                border: `1px solid ${activeWorkflow === i ? wf.color : "#222"}`,
              }}
            >
              {w.name}
            </button>
          ))}
        </div>

        {/* Workflow Card */}
        <div style={{
          background: "#111116",
          border: `1px solid #1E1E28`,
          borderRadius: 16,
          padding: "28px",
          marginBottom: 24,
        }}>
          {/* Trigger Badge */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{
                background: wf.color + "20",
                border: `1px solid ${wf.color}40`,
                borderRadius: 8, padding: "6px 14px",
                fontSize: 12, fontWeight: 600, color: wf.color,
                fontFamily: "'DM Mono', monospace",
              }}>
                TRIGGER: {wf.trigger}
              </div>
              <span style={{ color: "#555", fontSize: 13 }}>{wf.triggerLabel}</span>
            </div>
            <button
              className="toggle-btn"
              onClick={() => setShowCode(!showCode)}
              style={{
                background: showCode ? wf.color : "#1a1a22",
                color: showCode ? "#000" : "#888",
                border: `1px solid ${showCode ? wf.color : "#333"}`,
                borderRadius: 8, padding: "6px 14px",
                fontSize: 12, fontWeight: 600,
              }}
            >
              {showCode ? "← Voir le flux" : "Voir le code →"}
            </button>
          </div>

          {!showCode ? (
            /* Steps Flow */
            <div>
              {wf.steps.map((step, i) => (
                <div key={i}>
                  <div
                    className="step-card"
                    onClick={() => setActiveStep(activeStep === i ? null : i)}
                    style={{
                      background: activeStep === i ? wf.color + "10" : "#0D0D12",
                      border: `1px solid ${activeStep === i ? wf.color + "40" : "#1E1E28"}`,
                      borderRadius: 12, padding: "16px 20px",
                      display: "flex", alignItems: "flex-start", gap: 16,
                    }}
                  >
                    <div style={{
                      width: 42, height: 42, borderRadius: 10,
                      background: wf.color + "15",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 20, flexShrink: 0,
                    }}>
                      {step.icon}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4, flexWrap: "wrap" }}>
                        <span style={{ fontWeight: 600, fontSize: 15 }}>{step.title}</span>
                        <span style={{
                          background: "#1a1a22", borderRadius: 6,
                          padding: "2px 8px", fontSize: 11, color: "#555",
                          fontFamily: "'DM Mono', monospace",
                        }}>⏱ {step.delay}</span>
                      </div>
                      {activeStep === i && (
                        <div>
                          <p style={{ color: "#888", fontSize: 13, lineHeight: 1.6, marginBottom: 8 }}>{step.desc}</p>
                          <span style={{
                            background: wf.color + "20", color: wf.color,
                            borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 500,
                          }}>🔧 {step.tool}</span>
                        </div>
                      )}
                      {activeStep !== i && (
                        <p style={{ color: "#555", fontSize: 13, lineHeight: 1.5 }}>{step.desc.slice(0, 70)}…</p>
                      )}
                    </div>
                    <span style={{ color: "#333", fontSize: 18, flexShrink: 0 }}>
                      {activeStep === i ? "▲" : "▼"}
                    </span>
                  </div>
                  {i < wf.steps.length - 1 && (
                    <div className="arrow" style={{
                      textAlign: "center", color: wf.color + "60",
                      fontSize: 18, padding: "4px 0",
                    }}>↓</div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            /* Code View */
            <div style={{
              background: "#080810",
              border: "1px solid #1a1a2a",
              borderRadius: 12, padding: "20px",
              fontFamily: "'DM Mono', monospace",
              fontSize: 12, lineHeight: 1.8,
              color: "#c9d1d9", overflow: "auto",
              maxHeight: 400,
            }}>
              <div style={{ color: "#555", marginBottom: 12, fontSize: 11 }}>
                // Node.js / Express — Copiez ce code dans votre serveur webhook
              </div>
              <pre style={{ color: "#a8d8a8" }}>{wf.code}</pre>
            </div>
          )}
        </div>

        {/* Setup Guide */}
        <div style={{
          background: "#111116",
          border: "1px solid #1E1E28",
          borderRadius: 16, padding: "28px",
          marginBottom: 24,
        }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: "#ddd" }}>
            ⚙️ Guide d'intégration en 4 étapes
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
            {setupSteps.map((s) => (
              <div key={s.n} className="setup-card" style={{
                background: "#0D0D12",
                border: "1px solid #1E1E28",
                borderRadius: 12, padding: "16px",
              }}>
                <div style={{
                  fontSize: 28, fontWeight: 800,
                  color: s.color + "30",
                  fontFamily: "'DM Mono', monospace",
                  lineHeight: 1, marginBottom: 8,
                }}>{s.n}</div>
                <div style={{
                  background: s.color + "20", color: s.color,
                  borderRadius: 5, padding: "2px 7px", fontSize: 10,
                  fontWeight: 600, display: "inline-block", marginBottom: 8,
                }}>{s.badge}</div>
                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>{s.title}</div>
                <div style={{ color: "#555", fontSize: 12, lineHeight: 1.5 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* URL Info */}
        <div style={{
          background: "#0D1117",
          border: "1px solid #00E5A040",
          borderRadius: 12, padding: "18px 22px",
          display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap",
        }}>
          <div className="pulse-dot" style={{ background: "#00E5A0", flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: 12, color: "#555", marginBottom: 3 }}>URL Pulse à configurer dans Chariow</div>
            <div style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: 13, color: "#00E5A0",
            }}>
              https://votre-serveur.railway.app/webhooks/chariow
            </div>
          </div>
          <div style={{ marginLeft: "auto", fontSize: 12, color: "#444" }}>
            Automation → Pulses → Ajouter
          </div>
        </div>

      </div>
    </div>
  );
}
