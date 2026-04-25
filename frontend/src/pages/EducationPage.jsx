const tips = [
  "Never click unknown links in chats or emails.",
  "Always verify the sender's identity before sharing sensitive info.",
  "Enable two-factor authentication (2FA) on all important accounts.",
  "Never share OTP codes, passwords, or recovery phrases.",
  "Avoid downloading files from suspicious or unexpected messages.",
  "Report suspicious messages to your IT/security team immediately.",
];

function EducationPage() {
  return (
    <section>
      <div className="page-header">
        <h2>Cybersecurity Education</h2>
        <p>Awareness tips to reduce phishing and fraud risk</p>
      </div>

      <div className="tips-grid">
        {tips.map((tip) => (
          <article key={tip} className="tip-card">
            <h3>Security Tip</h3>
            <p>{tip}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default EducationPage;
