export function DashboardB() {
  const stats = [
    { label: 'Disbursements', value: '2,847', sub: 'Total processed', icon: 'receipt_long', color: '#FFB7C5', rgb: '255,183,197', trend: '+12.4%', up: true },
    { label: 'Volume', value: '₹4.2Cr', sub: 'Funds disbursed', icon: 'account_balance', color: '#4de082', rgb: '77,224,130', trend: '+8.1%', up: true },
    { label: 'Flagged', value: '34', sub: 'High risk alerts', icon: 'gpp_bad', color: '#ffb4ab', rgb: '255,180,171', trend: '-5.3%', up: false },
    { label: 'Anchors', value: '891', sub: 'Chain records', icon: 'link', color: '#bec6e0', rgb: '190,198,224', trend: '+2.0%', up: true },
  ];

  const txns = [
    { name: 'Rajesh Kumar', scheme: 'PM-KISAN', amount: '₹6,000', risk: 0.12, status: 'APPROVED', time: '2m ago', id: 'TC-2847' },
    { name: 'Sunita Devi', scheme: 'MGNREGA', amount: '₹12,400', risk: 0.74, status: 'FLAGGED', time: '8m ago', id: 'TC-2846' },
    { name: 'Mohan Singh', scheme: 'PMAY', amount: '₹1,20,000', risk: 0.28, status: 'APPROVED', time: '15m ago', id: 'TC-2845' },
    { name: 'Priya Sharma', scheme: 'PM-KISAN', amount: '₹6,000', risk: 0.09, status: 'APPROVED', time: '22m ago', id: 'TC-2844' },
    { name: 'Arjun Patel', scheme: 'PMEGP', amount: '₹2,50,000', risk: 0.91, status: 'FLAGGED', time: '31m ago', id: 'TC-2843' },
  ];

  const schemes = [
    { name: 'PM-KISAN', pct: 38, amount: '₹1.6Cr', color: '#FFB7C5' },
    { name: 'MGNREGA', pct: 24, amount: '₹1.0Cr', color: '#c4b2f0' },
    { name: 'PMAY', pct: 19, amount: '₹0.8Cr', color: '#4de082' },
    { name: 'PMEGP', pct: 12, amount: '₹0.5Cr', color: '#f0c060' },
    { name: 'Others', pct: 7, amount: '₹0.3Cr', color: '#9e8c8f' },
  ];

  const riskColor = (r: number) => r > 0.7 ? '#ffb4ab' : r > 0.4 ? '#f0c060' : '#4de082';
  const statusStyle = (s: string) => s === 'APPROVED'
    ? { bg: 'rgba(77,224,130,0.08)', border: 'rgba(77,224,130,0.2)', color: '#4de082' }
    : { bg: 'rgba(255,180,171,0.08)', border: 'rgba(255,180,171,0.2)', color: '#ffb4ab' };

  return (
    <div style={{ fontFamily: "'Manrope', system-ui, sans-serif", background: '#020617', minHeight: '100vh', display: 'flex', color: '#e0e3e5' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 2px; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.3} }
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        tr.tx-row:hover { background: rgba(255,255,255,0.025) !important; }
      `}</style>

      {/* Sidebar — frosted glass with gradient accent */}
      <aside style={{
        width: 248, flexShrink: 0,
        background: 'linear-gradient(180deg, rgba(16,20,21,0.98) 0%, rgba(8,12,20,0.98) 100%)',
        borderRight: '1px solid rgba(255,183,197,0.08)',
        display: 'flex', flexDirection: 'column', padding: '20px 14px',
        backdropFilter: 'blur(24px)',
        position: 'sticky', top: 0, height: '100vh',
      }}>
        {/* Brand with gradient underline */}
        <div style={{ marginBottom: 24, padding: '6px 10px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(255,183,197,0.12)', border: '1px solid rgba(255,183,197,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 15, color: '#FFB7C5' }}>verified_user</span>
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: '#FFB7C5', letterSpacing: '-0.3px' }}>TrustChain</div>
          </div>
          <div style={{ fontSize: 9.5, letterSpacing: '0.1em', color: '#514345', textTransform: 'uppercase', paddingLeft: 2 }}>Intelligence-Driven Governance</div>
          <div style={{ height: 1, marginTop: 16, background: 'linear-gradient(90deg, rgba(255,183,197,0.3), transparent)' }} />
        </div>

        {/* Section label */}
        <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', color: '#514345', textTransform: 'uppercase', padding: '0 10px 8px' }}>Navigation</div>

        {/* Nav */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
          {[
            { id: 'home', label: 'Overview', icon: 'home', active: true, badge: null },
            { id: 'ledger', label: 'Ledger Explorer', icon: 'database', active: false, badge: null },
            { id: 'audit', label: 'Risk Audit', icon: 'monitoring', active: false, badge: '34' },
            { id: 'admin', label: 'Admin Portal', icon: 'shield_person', active: false, badge: null },
            { id: 'settings', label: 'Settings', icon: 'settings', active: false, badge: null },
          ].map(item => (
            <button key={item.id} style={{
              display: 'flex', alignItems: 'center', gap: 9, padding: '9px 10px', borderRadius: 9,
              fontSize: 12.5, fontWeight: item.active ? 700 : 500, cursor: 'pointer',
              background: item.active ? 'rgba(255,183,197,0.1)' : 'transparent',
              color: item.active ? '#FFB7C5' : '#6b5d60',
              border: 'none', textAlign: 'left', width: '100%',
              boxShadow: item.active ? 'inset 0 0 0 1px rgba(255,183,197,0.15)' : 'none',
              transition: 'all 0.12s',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: 17, flexShrink: 0 }}>{item.icon}</span>
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.badge && (
                <span style={{ fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 20, background: 'rgba(255,180,171,0.15)', color: '#ffb4ab', border: '1px solid rgba(255,180,171,0.2)' }}>{item.badge}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Bottom: network status + user */}
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ padding: '10px 12px', borderRadius: 9, background: 'rgba(77,224,130,0.05)', border: '1px solid rgba(77,224,130,0.1)', display: 'flex', alignItems: 'center', gap: 7 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#4de082', boxShadow: '0 0 5px #4de082', animation: 'pulse 2s infinite', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#4de082' }}>Chain Healthy</div>
              <div style={{ fontSize: 9, color: '#514345' }}>2,847 blocks verified</div>
            </div>
          </div>
          <div style={{ height: 1, background: 'rgba(255,255,255,0.05)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px' }}>
            <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg, rgba(255,183,197,0.2), rgba(255,183,197,0.05))', border: '1.5px solid rgba(255,183,197,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 15, color: '#FFB7C5' }}>person</span>
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#e0e3e5' }}>admin</div>
              <div style={{ fontSize: 9, color: '#514345', letterSpacing: '0.04em' }}>System Admin</div>
            </div>
            <span className="material-symbols-outlined" style={{ fontSize: 15, color: '#514345', marginLeft: 'auto' }}>more_vert</span>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>

        {/* Topbar with gradient */}
        <header style={{
          background: 'rgba(2,6,23,0.9)', backdropFilter: 'blur(24px)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          padding: '0 28px', height: 58,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          position: 'sticky', top: 0, zIndex: 10,
        }}>
          {/* Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 11, color: '#514345' }}>Dashboard</span>
            <span className="material-symbols-outlined" style={{ fontSize: 12, color: '#514345' }}>chevron_right</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#e0e3e5' }}>Intelligence Overview</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Date range */}
            <div style={{ fontSize: 11, padding: '5px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', color: '#9e8c8f', display: 'flex', alignItems: 'center', gap: 5 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 13 }}>calendar_month</span>
              Last 30 Days
            </div>
            {/* Alerts */}
            <button style={{ position: 'relative', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, padding: '5px 7px', cursor: 'pointer', color: '#9e8c8f' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 18, display: 'block' }}>notifications</span>
              <span style={{ position: 'absolute', top: 4, right: 4, width: 6, height: 6, borderRadius: '50%', background: '#ffb4ab', border: '1px solid #020617' }} />
            </button>
            {/* Refresh */}
            <button style={{ background: 'rgba(255,183,197,0.08)', border: '1px solid rgba(255,183,197,0.15)', borderRadius: 8, padding: '5px 12px', cursor: 'pointer', color: '#FFB7C5', fontSize: 11, fontWeight: 600, fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>refresh</span>
              Refresh
            </button>
          </div>
        </header>

        <main style={{ flex: 1, padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 22 }}>

          {/* Stats — glass cards with colored header strips */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
            {stats.map((s, i) => (
              <div key={i} style={{
                borderRadius: 14, overflow: 'hidden',
                border: `1px solid rgba(${s.rgb},0.12)`,
                boxShadow: `0 4px 20px rgba(0,0,0,0.25), 0 0 0 1px rgba(${s.rgb},0.04)`,
                background: 'rgba(16,20,21,0.8)',
              }}>
                {/* Colored top strip */}
                <div style={{ padding: '12px 16px', background: `rgba(${s.rgb},0.07)`, borderBottom: `1px solid rgba(${s.rgb},0.1)`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 15, color: s.color }}>{s.icon}</span>
                    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: s.color }}>{s.label}</span>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 700, color: s.up ? '#4de082' : '#ffb4ab' }}>{s.trend}</span>
                </div>
                {/* Value area */}
                <div style={{ padding: '14px 16px' }}>
                  <div style={{ fontSize: 26, fontWeight: 800, color: '#e0e3e5', letterSpacing: '-0.5px' }}>{s.value}</div>
                  <div style={{ fontSize: 10, color: '#514345', marginTop: 4 }}>{s.sub}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Main grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 18 }}>

            {/* Left */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* Fund breakdown - horizontal bar chart */}
              <div style={{ background: 'rgba(16,20,21,0.8)', borderRadius: 14, padding: '20px 22px', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 4px 20px rgba(0,0,0,0.25)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#e0e3e5' }}>Fund Distribution</div>
                    <div style={{ fontSize: 10.5, color: '#514345', marginTop: 2 }}>By scheme · Last 30 days · Total ₹4.2Cr</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {['Bar', 'Pie'].map((v, i) => (
                      <button key={v} style={{ fontSize: 10, padding: '4px 10px', borderRadius: 6, background: i === 0 ? 'rgba(255,183,197,0.1)' : 'transparent', border: `1px solid ${i === 0 ? 'rgba(255,183,197,0.2)' : 'rgba(255,255,255,0.06)'}`, color: i === 0 ? '#FFB7C5' : '#514345', cursor: 'pointer', fontFamily: 'inherit' }}>{v}</button>
                    ))}
                  </div>
                </div>

                {/* Horizontal bars */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {schemes.map((s, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 64, fontSize: 10.5, fontWeight: 600, color: '#9e8c8f', textAlign: 'right', flexShrink: 0 }}>{s.name}</div>
                      <div style={{ flex: 1, height: 18, borderRadius: 4, background: 'rgba(255,255,255,0.04)', overflow: 'hidden', position: 'relative' }}>
                        <div style={{ width: `${s.pct}%`, height: '100%', background: `linear-gradient(90deg, ${s.color} 0%, ${s.color}88 100%)`, borderRadius: 4, boxShadow: `0 0 8px ${s.color}30`, display: 'flex', alignItems: 'center', paddingLeft: 8 }}>
                          <span style={{ fontSize: 9, fontWeight: 700, color: 'rgba(0,0,0,0.5)', whiteSpace: 'nowrap' }}>{s.pct}%</span>
                        </div>
                      </div>
                      <div style={{ width: 52, fontSize: 10.5, fontWeight: 700, color: '#e0e3e5', textAlign: 'right', flexShrink: 0 }}>{s.amount}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent transactions */}
              <div style={{ background: 'rgba(16,20,21,0.8)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 4px 20px rgba(0,0,0,0.25)', overflow: 'hidden' }}>
                <div style={{ padding: '16px 22px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#9e8c8f' }}>receipt_long</span>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#e0e3e5' }}>Recent Transactions</div>
                  </div>
                  <button style={{ fontSize: 11, color: '#FFB7C5', background: 'rgba(255,183,197,0.06)', border: '1px solid rgba(255,183,197,0.12)', borderRadius: 7, padding: '4px 10px', cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 4 }}>
                    View All <span className="material-symbols-outlined" style={{ fontSize: 12 }}>arrow_forward</span>
                  </button>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                      {['ID', 'Beneficiary', 'Scheme', 'Amount', 'Risk Score', 'Status', 'Time'].map(h => (
                        <th key={h} style={{ padding: '9px 14px', textAlign: 'left', fontSize: 9.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#514345', borderBottom: '1px solid rgba(255,255,255,0.05)', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {txns.map((t, i) => {
                      const ss = statusStyle(t.status);
                      return (
                        <tr key={i} className="tx-row" style={{ borderBottom: i < txns.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none', cursor: 'pointer', transition: 'background 0.1s' }}>
                          <td style={{ padding: '10px 14px', color: '#514345', fontSize: 10.5, fontFamily: 'monospace' }}>{t.id}</td>
                          <td style={{ padding: '10px 14px', color: '#e0e3e5', fontWeight: 600, fontSize: 12 }}>{t.name}</td>
                          <td style={{ padding: '10px 14px', fontSize: 11 }}>
                            <span style={{ padding: '2px 7px', borderRadius: 4, background: 'rgba(255,255,255,0.04)', color: '#9e8c8f', fontSize: 10.5 }}>{t.scheme}</span>
                          </td>
                          <td style={{ padding: '10px 14px', color: '#e0e3e5', fontWeight: 700, fontSize: 12 }}>{t.amount}</td>
                          <td style={{ padding: '10px 14px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <div style={{ width: 44, height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                <div style={{ width: `${t.risk * 100}%`, height: '100%', background: riskColor(t.risk) }} />
                              </div>
                              <span style={{ fontSize: 10, fontWeight: 700, color: riskColor(t.risk) }}>{Math.round(t.risk * 100)}%</span>
                            </div>
                          </td>
                          <td style={{ padding: '10px 14px' }}>
                            <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 5, background: ss.bg, border: `1px solid ${ss.border}`, color: ss.color, letterSpacing: '0.04em' }}>{t.status}</span>
                          </td>
                          <td style={{ padding: '10px 14px', color: '#514345', fontSize: 10.5, whiteSpace: 'nowrap' }}>{t.time}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

              {/* Chain integrity with visual indicator */}
              <div style={{ background: 'rgba(16,20,21,0.8)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 4px 20px rgba(0,0,0,0.25)', overflow: 'hidden' }}>
                <div style={{ padding: '14px 16px', background: 'rgba(77,224,130,0.04)', borderBottom: '1px solid rgba(77,224,130,0.08)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#4de082' }}>link</span>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: '#e0e3e5', flex: 1 }}>Chain Integrity</span>
                  <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: 'rgba(77,224,130,0.1)', border: '1px solid rgba(77,224,130,0.2)', color: '#4de082' }}>VALID</span>
                </div>
                {/* Progress-bar-style chain visualization */}
                <div style={{ padding: '14px 16px' }}>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontSize: 10, color: '#9e8c8f' }}>Chain completeness</span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: '#4de082' }}>100%</span>
                    </div>
                    <div style={{ height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                      <div style={{ width: '100%', height: '100%', background: 'linear-gradient(90deg, #4de082, #2bb85a)', borderRadius: 2, boxShadow: '0 0 8px rgba(77,224,130,0.4)' }} />
                    </div>
                  </div>
                  {[
                    { label: 'Head Hash', value: 'a3f8c2d1…e7b4', mono: true },
                    { label: 'Total Blocks', value: '2,847', mono: false },
                    { label: 'Integrity', value: '100% Verified', color: '#4de082' },
                    { label: 'Last Check', value: '2m ago', color: '#9e8c8f' },
                  ].map((row, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                      <span style={{ fontSize: 10.5, color: '#9e8c8f' }}>{row.label}</span>
                      <span style={{ fontSize: 10.5, fontWeight: 600, fontFamily: row.mono ? 'monospace' : 'inherit', color: (row as any).color || '#e0e3e5' }}>{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI model card */}
              <div style={{ background: 'rgba(16,20,21,0.8)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 4px 20px rgba(0,0,0,0.25)', overflow: 'hidden' }}>
                <div style={{ padding: '14px 16px', background: 'rgba(255,183,197,0.04)', borderBottom: '1px solid rgba(255,183,197,0.07)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#FFB7C5' }}>smart_toy</span>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: '#e0e3e5', flex: 1 }}>AI Anomaly Detector</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: '#4de082' }}>
                    <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#4de082', animation: 'pulse 2s infinite', display: 'inline-block' }} />
                    Live
                  </span>
                </div>
                <div style={{ padding: '14px 16px' }}>
                  {/* Model metrics */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                    {[
                      { label: 'Precision', value: '97.3%', color: '#4de082' },
                      { label: 'Recall', value: '94.8%', color: '#4de082' },
                    ].map((m, i) => (
                      <div key={i} style={{ padding: '10px 12px', borderRadius: 8, background: 'rgba(77,224,130,0.05)', border: '1px solid rgba(77,224,130,0.1)', textAlign: 'center' }}>
                        <div style={{ fontSize: 16, fontWeight: 800, color: m.color }}>{m.value}</div>
                        <div style={{ fontSize: 9.5, color: '#514345', marginTop: 2 }}>{m.label}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, padding: '5px 0', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                    <span style={{ color: '#9e8c8f' }}>Model</span>
                    <span style={{ fontFamily: 'monospace', color: '#e0e3e5' }}>Isolation Forest v2</span>
                  </div>
                </div>
              </div>

              {/* Polygon anchor */}
              <div style={{ background: 'rgba(16,20,21,0.8)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 4px 20px rgba(0,0,0,0.25)', overflow: 'hidden' }}>
                <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#bec6e0' }}>hub</span>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: '#e0e3e5', flex: 1 }}>Polygon Anchor</span>
                  <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 5, background: 'rgba(240,192,96,0.1)', border: '1px solid rgba(240,192,96,0.2)', color: '#f0c060' }}>Simulation</span>
                </div>
                <div style={{ padding: '14px 16px' }}>
                  {[
                    { label: 'Network', value: 'Mumbai Testnet' },
                    { label: 'Gas Price', value: '32 Gwei' },
                    { label: 'Last Tx', value: '0x4f2a…c8d3', mono: true },
                  ].map((row, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                      <span style={{ fontSize: 10.5, color: '#9e8c8f' }}>{row.label}</span>
                      <span style={{ fontSize: 10.5, fontWeight: 600, color: '#e0e3e5', fontFamily: (row as any).mono ? 'monospace' : 'inherit' }}>{row.value}</span>
                    </div>
                  ))}
                  <button style={{ marginTop: 12, width: '100%', padding: '9px', borderRadius: 9, background: 'linear-gradient(90deg, rgba(190,198,224,0.08), rgba(190,198,224,0.04))', border: '1px solid rgba(190,198,224,0.15)', color: '#bec6e0', fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 14 }}>bolt</span>
                    Trigger Anchor
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
