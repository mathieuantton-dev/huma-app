import { useState, useCallback } from "react";

// ─── localStorage (remplace window.storage de Claude) ─────────────────────
const store = {
  get: (k) => { try { const v = localStorage.getItem(k); return v ? { value: v } : null; } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
};

// ─── DATA ──────────────────────────────────────────────────────────────────
const WEEKS = {
  1: {
    label: "Semaine 1", subtitle: "Vérité & médias", color: "#C4622D",
    questions: [
      { id:"w1q1", day:"Lun", text:"Un mensonge partagé un million de fois devient-il une vérité ?", theme:"Vérité & rumeurs" },
      { id:"w1q2", day:"Mar", text:"Les réseaux sociaux nous rendent-ils plus bêtes ?", theme:"Médias numériques" },
      { id:"w1q3", day:"Mer", text:"Peut-on faire confiance à un journaliste payé par un milliardaire ?", theme:"Indépendance des médias" },
      { id:"w1q4", day:"Jeu", text:"L'IA est-elle plus fiable que tes professeurs ?", theme:"Intelligence artificielle" },
      { id:"w1q5", day:"Ven", text:"La liberté d'expression a-t-elle des limites ?", theme:"Liberté & droit" },
    ]
  },
  2: {
    label: "Semaine 2", subtitle: "Société & identité", color: "#5B8FC4",
    questions: [
      { id:"w2q1", day:"Lun", text:"La méritocratie est-elle un mythe ?", theme:"Société" },
      { id:"w2q2", day:"Mar", text:"Les influenceurs sont-ils responsables de ce qu'ils vendent ?", theme:"Influence" },
      { id:"w2q3", day:"Mer", text:"Peut-on rire de tout ?", theme:"Humour & limites" },
      { id:"w2q4", day:"Jeu", text:"Les jeunes sont-ils plus engagés politiquement que leurs parents ?", theme:"Politique" },
      { id:"w2q5", day:"Ven", text:"Le capitalisme peut-il être écologique ?", theme:"Environnement" },
    ]
  },
  3: {
    label: "Semaine 3", subtitle: "Science & croyance", color: "#6BAF76",
    questions: [
      { id:"w3q1", day:"Lun", text:"La science a-t-elle toujours raison ?", theme:"Épistémologie" },
      { id:"w3q2", day:"Mar", text:"Les vaccins : obligation ou choix personnel ?", theme:"Santé publique" },
      { id:"w3q3", day:"Mer", text:"Le complotisme est-il une forme de pensée critique ?", theme:"Croyances" },
      { id:"w3q4", day:"Jeu", text:"Doit-on toujours faire confiance aux experts ?", theme:"Expertise" },
      { id:"w3q5", day:"Ven", text:"Une opinion populaire est-elle forcément juste ?", theme:"Démocratie" },
    ]
  },
  4: {
    label: "Semaine 4", subtitle: "Pouvoir & argent", color: "#A47CC4",
    questions: [
      { id:"w4q1", day:"Lun", text:"Les riches méritent-ils leur fortune ?", theme:"Inégalités" },
      { id:"w4q2", day:"Mar", text:"Le vote est-il encore utile ?", theme:"Démocratie" },
      { id:"w4q3", day:"Mer", text:"Les grandes entreprises peuvent-elles être éthiques ?", theme:"Économie" },
      { id:"w4q4", day:"Jeu", text:"Faut-il interdire la pub aux moins de 18 ans ?", theme:"Publicité" },
      { id:"w4q5", day:"Ven", text:"La grève est-elle toujours légitime ?", theme:"Travail" },
    ]
  },
};

const C = {
  bg:"#0E0E0E", surface:"#171717", card:"#1F1F1F", border:"#2A2A2A",
  wood:"#C4622D", text:"#EFEFEF", muted:"#7A7A7A", dim:"#444",
  presse:"#5BA3D9", social:"#E07B54", edito:"#74B878",
  pour:"#5BA3D9", contre:"#E07B54", nuance:"#74B878",
};

function Spinner({ label = "Analyse en cours…" }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:16, padding:"60px 24px" }}>
      <div style={{ width:32, height:32, borderRadius:"50%", border:`2px solid ${C.border}`, borderTopColor:C.wood, animation:"huma-spin 0.8s linear infinite" }} />
      <div style={{ color:C.dim, fontSize:13 }}>{label}</div>
    </div>
  );
}

function ST({ children, mt = 20 }) {
  return <div style={{ fontSize:10, textTransform:"uppercase", letterSpacing:"0.13em", color:C.wood, fontWeight:700, marginTop:mt, marginBottom:10 }}>{children}</div>;
}

// ─── ÉCRAN DE CONFIGURATION (clé API) ─────────────────────────────────────
function SetupScreen({ onSave }) {
  const [key, setKey] = useState("");
  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
      <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:16, padding:36, maxWidth:420, width:"100%" }}>
        <div style={{ fontFamily:"Georgia,serif", fontSize:28, fontWeight:"bold", marginBottom:6 }}>
          HU<span style={{ color:C.wood }}>Mà</span>
        </div>
        <div style={{ fontSize:11, color:C.muted, marginBottom:28, textTransform:"uppercase", letterSpacing:"0.08em" }}>Configuration</div>
        <div style={{ fontSize:13, color:"#aaa", lineHeight:1.7, marginBottom:20 }}>
          Pour générer les mises en contexte, HUMà a besoin d'une clé API Anthropic.<br />
          <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color:C.wood }}>
            console.anthropic.com → API Keys
          </a>
        </div>
        <div style={{ fontSize:11, color:C.muted, marginBottom:6, fontWeight:600 }}>Clé API Anthropic</div>
        <input
          type="password"
          placeholder="sk-ant-api03-..."
          value={key}
          onChange={e => setKey(e.target.value)}
          onKeyDown={e => e.key === "Enter" && key.trim() && onSave(key.trim())}
          style={{ width:"100%", background:"#141414", border:`1px solid ${C.border}`, borderRadius:8, color:"#ddd", fontSize:13, padding:"10px 12px", marginBottom:14 }}
        />
        <button
          onClick={() => key.trim() && onSave(key.trim())}
          disabled={!key.trim()}
          style={{ width:"100%", background:key.trim()?C.wood:"#2a2a2a", color:key.trim()?"#fff":C.dim, border:"none", borderRadius:10, padding:"12px", fontSize:14, fontWeight:700, cursor:key.trim()?"pointer":"not-allowed" }}
        >
          Lancer l'application →
        </button>
        <div style={{ fontSize:11, color:C.dim, marginTop:14, lineHeight:1.6, textAlign:"center" }}>
          La clé est sauvegardée localement dans ton navigateur.<br />Elle n'est jamais envoyée ailleurs que vers Anthropic.
        </div>
      </div>
    </div>
  );
}

// ─── APPLICATION PRINCIPALE ────────────────────────────────────────────────
function HUMaApp({ apiKey, onLogout }) {
  const [week, setWeek]             = useState(1);
  const [view, setView]             = useState("questions");
  const [selectedQ, setSelectedQ]   = useState(null);
  const [ctxData, setCtxData]       = useState(null);
  const [loading, setLoading]       = useState(false);
  const [apiError, setApiError]     = useState(null);
  const [cache, setCache]           = useState({});
  const [feedbacks, setFeedbacks]   = useState([]);
  const [form, setForm]             = useState({ pseudo:"", position:"nuancé", comment:"" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted]   = useState(false);
  const [customTxt, setCustomTxt]   = useState("");

  const weekColor = WEEKS[week]?.color || C.wood;

  const loadFeedbacks = useCallback((qid) => {
    const stored = store.get("fb:" + qid);
    setFeedbacks(stored ? JSON.parse(stored.value) : []);
  }, []);

  const selectQuestion = useCallback(async (q) => {
    setSelectedQ(q);
    setCtxData(null);
    setApiError(null);
    setView("detail");

    if (cache[q.id]) { setCtxData(cache[q.id]); return; }

    const stored = store.get("ctx:" + q.id);
    if (stored) {
      const d = JSON.parse(stored.value);
      setCache(p => ({ ...p, [q.id]: d }));
      setCtxData(d);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1200,
          system: "Tu es un expert en éducation aux médias travaillant pour HUMà. Réponds UNIQUEMENT en JSON valide sans markdown ni backticks.",
          messages: [{
            role: "user",
            content: `Question HUMà : "${q.text}"\n\nGénère en JSON strict :\n{"contexte":"2-3 phrases pour lycéens 15-18 ans","pourquoi_clivante":"1-2 phrases sur ce qui divise","traitements":[{"source":"Presse nationale","titre":"titre fictif réaliste","angle":"angle en 1 phrase","biais":"nom du biais"},{"source":"Réseau social","titre":"post fictif viral","angle":"comment simplifié ou émotionnalisé","biais":"nom du biais"},{"source":"Éditorial engagé","titre":"titre fictif","angle":"angle partisan","biais":"nom du biais"}],"faits_cles":["fait 1","fait 2","fait 3"],"question_rebond":"question plus profonde","a_verifier":"source ou réflexe concret"}`
          }]
        })
      });
      const raw = await res.json();
      if (raw.error) throw new Error(raw.error.message);
      const txt = raw.content?.[0]?.text || "";
      const d = JSON.parse(txt.replace(/```json|```/g, "").trim());
      setCache(p => ({ ...p, [q.id]: d }));
      setCtxData(d);
      store.set("ctx:" + q.id, JSON.stringify(d));
    } catch (err) {
      setApiError(err.message || "Erreur inconnue");
    }
    setLoading(false);
  }, [cache, apiKey]);

  const submitFeedback = () => {
    if (!form.comment.trim() || !selectedQ) return;
    setSubmitting(true);
    const stored = store.get("fb:" + selectedQ.id);
    const list = stored ? JSON.parse(stored.value) : [];
    const entry = { id:Date.now(), pseudo:form.pseudo.trim()||"Anonyme", position:form.position, comment:form.comment.trim(), date:new Date().toLocaleDateString("fr-FR") };
    list.unshift(entry);
    store.set("fb:" + selectedQ.id, JSON.stringify(list));
    setFeedbacks(list);
    setForm({ pseudo:"", position:"nuancé", comment:"" });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
    setView("results");
    setSubmitting(false);
  };

  const goResults  = () => { if (!selectedQ) return; loadFeedbacks(selectedQ.id); setView("results"); };
  const goFeedback = () => { if (!selectedQ) return; setView("feedback"); };

  const total   = feedbacks.length;
  const nPour   = feedbacks.filter(f => f.position === "pour").length;
  const nContre = feedbacks.filter(f => f.position === "contre").length;
  const nNuance = feedbacks.filter(f => f.position === "nuancé").length;
  const allQ    = WEEKS[week]?.questions || [];
  const posColors = { pour:C.pour, nuancé:C.nuance, contre:C.contre };

  const navBtn = (active, col = C.wood) => ({
    background: active ? col+"22" : "transparent",
    color: active ? col : C.muted,
    border: `1px solid ${active ? col : C.border}`,
    borderRadius:8, padding:"5px 11px", fontSize:11, fontWeight:600, cursor:"pointer",
  });

  return (
    <div style={{ background:C.bg, color:C.text, minHeight:640, borderRadius:16, overflow:"hidden", display:"flex", flexDirection:"column", boxShadow:`0 0 0 1px ${C.border}` }}>

      {/* HEADER */}
      <div style={{ background:C.surface, padding:"11px 18px", borderBottom:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 }}>
        <div>
          <div style={{ fontFamily:"Georgia,serif", fontSize:22, fontWeight:"bold", lineHeight:1 }}>HU<span style={{ color:weekColor }}>Mà</span></div>
          <div style={{ fontSize:9, color:C.dim, textTransform:"uppercase", letterSpacing:"0.1em", marginTop:2 }}>{WEEKS[week]?.subtitle}</div>
        </div>
        <div style={{ display:"flex", gap:6, alignItems:"center", flexWrap:"wrap" }}>
          {selectedQ && (
            <>
              <button style={navBtn(view==="detail"||view==="questions")} onClick={() => setView(selectedQ ? "detail" : "questions")}>Contexte</button>
              <button style={navBtn(view==="results", C.pour)} onClick={goResults}>Résultats</button>
              <button style={navBtn(view==="feedback", C.nuance)} onClick={goFeedback}>Débattre</button>
            </>
          )}
          <button onClick={onLogout} title="Réinitialiser la clé API" style={{ background:"transparent", border:`1px solid ${C.border}`, borderRadius:8, color:C.dim, fontSize:10, padding:"5px 9px", cursor:"pointer" }}>⚙</button>
        </div>
      </div>

      {/* BODY */}
      <div style={{ display:"flex", flex:1, minHeight:0, height:589 }}>

        {/* SIDEBAR */}
        <div style={{ width:210, flexShrink:0, borderRight:`1px solid ${C.border}`, background:C.surface, overflowY:"auto", display:"flex", flexDirection:"column" }}>
          <div style={{ padding:"10px 12px", borderBottom:`1px solid ${C.border}` }}>
            <div style={{ fontSize:9, color:C.dim, textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:7 }}>Archives</div>
            <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
              {Object.entries(WEEKS).map(([w, data]) => {
                const wn = Number(w), ac = wn === week;
                return (
                  <button key={w} onClick={() => { setWeek(wn); setSelectedQ(null); setCtxData(null); setView("questions"); }} style={{ background:ac?data.color+"18":"transparent", border:`1px solid ${ac?data.color:C.border}`, borderRadius:8, padding:"7px 10px", cursor:"pointer", textAlign:"left", color:ac?data.color:C.muted }}>
                    <div style={{ fontSize:11, fontWeight:700 }}>{data.label}</div>
                    <div style={{ fontSize:10, color:ac?data.color+"99":C.dim, marginTop:1 }}>{data.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ flex:1, overflowY:"auto" }}>
            {allQ.map(q => {
              const ac = selectedQ?.id === q.id;
              return (
                <div key={q.id} onClick={() => selectQuestion(q)} style={{ padding:"12px 12px", borderBottom:`1px solid ${C.border}`, cursor:"pointer", background:ac?weekColor+"10":"transparent", borderLeft:`3px solid ${ac?weekColor:"transparent"}` }}>
                  <div style={{ fontSize:9, color:ac?weekColor:C.wood, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:4 }}>{q.day}</div>
                  <div style={{ fontSize:12, fontFamily:"Georgia,serif", fontStyle:"italic", color:ac?"#f0f0f0":"#999", lineHeight:1.4 }}>{q.text}</div>
                  <div style={{ fontSize:10, color:C.dim, marginTop:4 }}>{q.theme}</div>
                </div>
              );
            })}
          </div>

          <div style={{ padding:"10px 12px", borderTop:`1px solid ${C.border}`, flexShrink:0 }}>
            <div style={{ fontSize:9, color:C.dim, textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:6 }}>Ta question</div>
            <textarea value={customTxt} onChange={e => setCustomTxt(e.target.value)} placeholder="Une autre question clivante…" style={{ width:"100%", background:"#141414", border:`1px solid ${C.border}`, borderRadius:8, color:"#ddd", fontSize:12, padding:"8px 10px", resize:"none", height:52, lineHeight:1.4 }} />
            <button onClick={() => { const v = customTxt.trim(); if (!v) return; selectQuestion({ id:"custom_"+Date.now(), day:"?", text:v, theme:"Question personnelle" }); setCustomTxt(""); }} style={{ marginTop:6, width:"100%", background:C.wood, color:"#fff", border:"none", borderRadius:8, padding:"7px", fontSize:12, fontWeight:600, cursor:"pointer" }}>
              Analyser →
            </button>
          </div>
        </div>

        {/* MAIN */}
        <div style={{ flex:1, overflowY:"auto" }}>

          {(view==="questions" || !selectedQ) && (
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"100%", gap:14, padding:40, textAlign:"center" }}>
              <div style={{ fontFamily:"Georgia,serif", fontSize:64, opacity:0.06, color:"#fff", lineHeight:1 }}>❝</div>
              <div style={{ color:C.dim, fontSize:13, lineHeight:1.7 }}>Sélectionne une question<br />pour voir son analyse et débattre.</div>
            </div>
          )}

          {view==="detail" && selectedQ && (
            <div style={{ padding:24 }}>
              <div style={{ fontSize:9, color:weekColor, textTransform:"uppercase", letterSpacing:"0.12em", fontWeight:700, marginBottom:6 }}>{selectedQ.day} · {selectedQ.theme}</div>
              <div style={{ fontFamily:"Georgia,serif", fontSize:21, fontWeight:"bold", lineHeight:1.3, marginBottom:20 }}>{selectedQ.text}</div>
              {loading && <Spinner />}
              {apiError && (
                <div style={{ background:"rgba(200,60,60,0.1)", border:"1px solid rgba(200,60,60,0.25)", borderRadius:10, padding:16, color:"#e07070", fontSize:13, lineHeight:1.6 }}>
                  <div style={{ fontWeight:700, marginBottom:6 }}>Erreur API</div>
                  <div style={{ color:"#a05050", fontSize:12, marginBottom:10 }}>{apiError}</div>
                  <button onClick={() => selectQuestion(selectedQ)} style={{ background:C.wood, color:"#fff", border:"none", borderRadius:8, padding:"6px 14px", fontSize:12, fontWeight:600, cursor:"pointer" }}>Réessayer</button>
                </div>
              )}
              {!loading && !apiError && ctxData && (
                <>
                  <ST mt={0}>Mise en contexte</ST>
                  <div style={{ background:C.card, borderRadius:10, padding:16, fontSize:13, lineHeight:1.7, color:"#bbb", borderLeft:`3px solid ${weekColor}` }}>
                    {ctxData.contexte}
                    {ctxData.pourquoi_clivante && (<><div style={{ borderTop:`1px solid ${C.border}`, margin:"10px 0" }} /><span style={{ color:"#666", fontSize:12, fontStyle:"italic" }}>{ctxData.pourquoi_clivante}</span></>)}
                  </div>
                  <ST>Le même fait, 3 traitements différents</ST>
                  <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                    {(ctxData.traitements||[]).map((t, i) => {
                      const c = [C.presse, C.social, C.edito][i] || C.presse;
                      return (
                        <div key={i} style={{ background:C.card, borderRadius:10, padding:14, border:`1px solid ${C.border}` }}>
                          <div style={{ fontSize:9, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase", color:c, marginBottom:6 }}>{t.source}</div>
                          <div style={{ fontFamily:"Georgia,serif", fontSize:14, fontStyle:"italic", color:"#ddd", marginBottom:7, lineHeight:1.45 }}>"{t.titre}"</div>
                          <div style={{ fontSize:12, color:"#888", lineHeight:1.55, marginBottom:8 }}>{t.angle}</div>
                          <span style={{ display:"inline-block", fontSize:10, padding:"3px 9px", borderRadius:20, fontWeight:600, background:c+"20", color:c }}>Biais : {t.biais}</span>
                        </div>
                      );
                    })}
                  </div>
                  <ST>Faits clés</ST>
                  <div style={{ background:C.card, borderRadius:10, padding:14, display:"flex", flexDirection:"column", gap:9 }}>
                    {(ctxData.faits_cles||[]).map((f, i) => (
                      <div key={i} style={{ display:"flex", gap:10, alignItems:"flex-start", fontSize:12.5, color:"#aaa", lineHeight:1.55 }}>
                        <div style={{ width:6, height:6, borderRadius:"50%", background:C.wood, flexShrink:0, marginTop:5 }} />
                        <div>{f}</div>
                      </div>
                    ))}
                    {ctxData.a_verifier && (
                      <div style={{ display:"flex", gap:10, alignItems:"flex-start", fontSize:12.5, color:"#aaa", lineHeight:1.55, marginTop:2 }}>
                        <div style={{ width:6, height:6, borderRadius:"50%", background:C.edito, flexShrink:0, marginTop:5 }} />
                        <div><span style={{ color:C.edito, fontWeight:600 }}>Pour vérifier : </span>{ctxData.a_verifier}</div>
                      </div>
                    )}
                  </div>
                  {ctxData.question_rebond && (
                    <>
                      <ST>Pour aller plus loin</ST>
                      <div style={{ background:"#160E07", border:`1px solid #3A2010`, borderRadius:10, padding:16 }}>
                        <div style={{ fontSize:9, textTransform:"uppercase", letterSpacing:"0.12em", color:C.wood, fontWeight:700, marginBottom:8 }}>Question rebond</div>
                        <div style={{ fontFamily:"Georgia,serif", fontSize:14, fontStyle:"italic", color:"#ddd", lineHeight:1.55 }}>{ctxData.question_rebond}</div>
                      </div>
                    </>
                  )}
                  <div style={{ display:"flex", gap:10, marginTop:22 }}>
                    <button onClick={goFeedback} style={{ flex:2, background:C.wood, color:"#fff", border:"none", borderRadius:10, padding:"12px", fontSize:13, fontWeight:700, cursor:"pointer" }}>Partager mon avis →</button>
                    <button onClick={goResults} style={{ flex:1, background:"transparent", color:C.muted, border:`1px solid ${C.border}`, borderRadius:10, padding:"12px", fontSize:13, fontWeight:600, cursor:"pointer" }}>Voir les résultats</button>
                  </div>
                </>
              )}
            </div>
          )}

          {view==="results" && selectedQ && (
            <div style={{ padding:24 }}>
              <div style={{ fontSize:9, color:C.pour, textTransform:"uppercase", letterSpacing:"0.12em", fontWeight:700, marginBottom:6 }}>Résultats du débat</div>
              <div style={{ fontFamily:"Georgia,serif", fontSize:18, fontWeight:"bold", lineHeight:1.35, color:"#ddd", marginBottom:20 }}>{selectedQ.text}</div>
              {submitted && <div style={{ background:"rgba(116,184,120,0.12)", border:"1px solid rgba(116,184,120,0.3)", borderRadius:10, padding:12, color:C.edito, fontSize:13, marginBottom:16 }}>✓ Ton avis a été partagé !</div>}
              {total === 0 ? (
                <div style={{ textAlign:"center", padding:"50px 20px", color:C.dim }}>
                  <div style={{ fontSize:36, marginBottom:12, opacity:0.25 }}>💬</div>
                  <div style={{ fontSize:13, lineHeight:1.7 }}>Aucun retour pour l'instant.</div>
                  <button onClick={goFeedback} style={{ marginTop:16, background:C.wood, color:"#fff", border:"none", borderRadius:8, padding:"8px 18px", fontSize:13, fontWeight:600, cursor:"pointer" }}>Partager mon avis →</button>
                </div>
              ) : (
                <>
                  <ST mt={0}>Distribution · {total} avis</ST>
                  <div style={{ background:C.card, borderRadius:10, padding:16, marginBottom:20 }}>
                    <div style={{ display:"flex", height:16, borderRadius:8, overflow:"hidden", marginBottom:12, gap:2 }}>
                      {nPour > 0   && <div style={{ flex:nPour,   background:C.pour,   borderRadius:4 }} />}
                      {nNuance > 0 && <div style={{ flex:nNuance, background:C.nuance, borderRadius:4 }} />}
                      {nContre > 0 && <div style={{ flex:nContre, background:C.contre, borderRadius:4 }} />}
                    </div>
                    <div style={{ display:"flex", gap:18 }}>
                      {[["Pour",nPour,C.pour],["Nuancé",nNuance,C.nuance],["Contre",nContre,C.contre]].map(([l,n,c]) => (
                        <div key={l} style={{ display:"flex", alignItems:"center", gap:6, fontSize:12 }}>
                          <div style={{ width:9, height:9, borderRadius:2, background:c }} />
                          <span style={{ color:"#999" }}>{l}</span>
                          <span style={{ color:"#fff", fontWeight:700 }}>{n}</span>
                          <span style={{ color:C.dim, fontSize:10 }}>({total>0?Math.round(n/total*100):0}%)</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <ST>Avis partagés</ST>
                  <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:20 }}>
                    {feedbacks.map(fb => {
                      const pc = posColors[fb.position] || C.muted;
                      return (
                        <div key={fb.id} style={{ background:C.card, borderRadius:10, padding:14, border:`1px solid ${C.border}` }}>
                          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:9 }}>
                            <div style={{ display:"flex", alignItems:"center", gap:9 }}>
                              <div style={{ width:28, height:28, borderRadius:"50%", background:pc+"25", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:pc }}>{fb.pseudo?.[0]?.toUpperCase()||"A"}</div>
                              <span style={{ fontSize:13, fontWeight:600, color:"#ccc" }}>{fb.pseudo}</span>
                            </div>
                            <span style={{ fontSize:9, padding:"3px 9px", borderRadius:20, background:pc+"25", color:pc, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.07em" }}>{fb.position}</span>
                          </div>
                          <div style={{ fontSize:13, color:"#999", lineHeight:1.6, fontStyle:"italic" }}>"{fb.comment}"</div>
                          <div style={{ fontSize:10, color:C.dim, marginTop:7 }}>{fb.date}</div>
                        </div>
                      );
                    })}
                  </div>
                  <button onClick={goFeedback} style={{ width:"100%", background:"transparent", color:C.muted, border:`1px solid ${C.border}`, borderRadius:10, padding:"10px", fontSize:13, fontWeight:600, cursor:"pointer" }}>+ Ajouter mon avis</button>
                </>
              )}
            </div>
          )}

          {view==="feedback" && selectedQ && (
            <div style={{ padding:24 }}>
              <div style={{ fontSize:9, color:C.edito, textTransform:"uppercase", letterSpacing:"0.12em", fontWeight:700, marginBottom:6 }}>Partager mon avis</div>
              <div style={{ fontFamily:"Georgia,serif", fontSize:15, fontStyle:"italic", color:"#ccc", lineHeight:1.5, marginBottom:22, padding:14, background:C.card, borderRadius:10, borderLeft:`3px solid ${weekColor}` }}>{selectedQ.text}</div>
              {submitted && <div style={{ background:"rgba(116,184,120,0.12)", border:"1px solid rgba(116,184,120,0.3)", borderRadius:10, padding:12, color:C.edito, fontSize:13, marginBottom:16 }}>✓ Avis partagé !</div>}
              <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
                <div>
                  <div style={{ fontSize:11, color:C.muted, marginBottom:6, fontWeight:600 }}>Prénom ou pseudo (optionnel)</div>
                  <input type="text" placeholder="Anonyme" value={form.pseudo} onChange={e => setForm({ ...form, pseudo:e.target.value })} style={{ width:"100%", background:"#141414", border:`1px solid ${C.border}`, borderRadius:8, color:"#ddd", fontSize:13, padding:"10px 12px" }} />
                </div>
                <div>
                  <div style={{ fontSize:11, color:C.muted, marginBottom:8, fontWeight:600 }}>Ta position</div>
                  <div style={{ display:"flex", gap:8 }}>
                    {[["pour","Pour"],["nuancé","Nuancé"],["contre","Contre"]].map(([k,l]) => {
                      const c = posColors[k];
                      return <button key={k} onClick={() => setForm({ ...form, position:k })} style={{ flex:1, padding:"10px 6px", borderRadius:10, border:`1px solid ${form.position===k?c:C.border}`, background:form.position===k?c+"22":"transparent", color:form.position===k?c:C.muted, fontWeight:form.position===k?700:400, fontSize:13, cursor:"pointer" }}>{l}</button>;
                    })}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize:11, color:C.muted, marginBottom:6, fontWeight:600 }}>Ton argument principal</div>
                  <textarea placeholder="Qu'est-ce qui t'a frappé ? Quel argument as-tu défendu ?" value={form.comment} onChange={e => setForm({ ...form, comment:e.target.value })} style={{ width:"100%", background:"#141414", border:`1px solid ${C.border}`, borderRadius:8, color:"#ddd", fontSize:13, padding:"10px 12px", resize:"none", height:100, lineHeight:1.5 }} />
                </div>
                <button onClick={submitFeedback} disabled={!form.comment.trim()||submitting} style={{ background:form.comment.trim()?C.wood:"#2a2a2a", color:form.comment.trim()?"#fff":C.dim, border:"none", borderRadius:10, padding:"13px", fontSize:14, fontWeight:700, cursor:form.comment.trim()?"pointer":"not-allowed" }}>
                  {submitting ? "Envoi…" : "Partager mon avis →"}
                </button>
                <div style={{ fontSize:11, color:C.dim, textAlign:"center", lineHeight:1.6 }}>Avis enregistré sur cet appareil.<br />Reste respectueux·se dans tes propos.</div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

// ─── ROOT ──────────────────────────────────────────────────────────────────
export default function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("huma_key") || "");
  const handleSave   = (k) => { localStorage.setItem("huma_key", k); setApiKey(k); };
  const handleLogout = () => { localStorage.removeItem("huma_key"); setApiKey(""); };
  if (!apiKey) return <SetupScreen onSave={handleSave} />;
  return <HUMaApp apiKey={apiKey} onLogout={handleLogout} />;
}
