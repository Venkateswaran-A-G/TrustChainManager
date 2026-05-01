export function DashboardA() {
  const stats = [
    { label: 'Total Disbursements', value: '2,847', delta: '+12.4%', icon: 'receipt_long', color: '#FFB7C5', glow: 'rgba(255,183,197,0.2)' },
    { label: 'Total Volume', value: '₹4.2Cr', delta: '+8.1%', icon: 'account_balance', color: '#4de082', glow: 'rgba(77,224,130,0.2)' },
    { label: 'Flagged Transactions', value: '34', delta: '-5.3%', icon: 'gpp_bad', color: '#ffb4ab', glow: 'rgba(255,180,171,0.2)' },
    { label: 'Chain Anchors', value: '891', delta: '+2.0%', icon: 'link', color: '#bec6e0', glow: 'rgba(190,198,224,0.2)' },
  ];

  const txns = [
    { name: 'Rajesh Kumar', scheme: 'PM-KISAN', amount: '₹6,000', risk: 0.12, status: 'APPROVED', time: '2m ago' },
    { name: 'Sunita Devi', scheme: 'MGNREGA', amount: '₹12,400', risk: 0.74, status: 'FLAGGED', time: '8m ago' },
    { name: 'Mohan Singh', scheme: 'PMAY', amount: '₹1,20,000', risk: 0.28, status: 'APPROVED', time: '15m ago' },
    { name: 'Priya Sharma', scheme: 'PM-KISAN', amount: '₹6,000', risk: 0.09, status: 'APPROVED', time: '22m ago' },
    { name: 'Arjun Patel', scheme: 'PMEGP', amount: '₹2,50,000', risk: 0.91, status: 'FLAGGED', time: '31m ago' },
  ];

  const chartBars = [
    { label: 'PM-KISAN', pct: 82, color: '#FFB7C5' },
    { label: 'MGNREGA', pct: 61, color: '#c4b2f0' },
    { label: 'PMAY', pct: 48, color: '#4de082' },
    { label: 'PMEGP', pct: 35, color: '#bec6e0' },
    { label: 'NSAP', pct: 27, color: '#f0c060' },
    { label: 'Others', pct: 19, color: '#9e8c8f' },
  ];

  const navItems = [
    { id: 'home', label: 'Overview', icon: 'home', active: true },
    { id: 'ledger', label: 'Ledger Explorer', icon: 'database', active: false },
    { id: 'audit', label: 'Risk Audit', icon: 'monitoring', active: false },
    { id: 'admin', label: 'Admin Portal', icon: 'shield_person', active: false },
    { id: 'settings', label: 'Settings', icon: 'settings', active: false },
  ];

  const riskColor = (r: number) => r > 0.7 ? '#ffb4ab' : r > 0.4 ? '#f0c060' : '#4de082';
  const statusStyle = (s: string) => s === 'APPROVED'
    ? { bg: 'rgba(77,224,130,0.1)', border: 'rgba(77,224,130,0.25)', color: '#4de082' }
    : { bg: 'rgba(255,180,171,0.1)', border: 'rgba(255,180,171,0.25)', color: '#ffb4ab' };

  return (
    <div style={{ fontFamily: "'Manrope', system-ui, sans-serif", background: '#020617', minHeight: '100vh', display: 'flex', color: '#e0e3e5' }}>
      {/* Font imports */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 2px; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
        .fade-up { animation: fadeUp 0.3s ease both; }
        .bar-hover:hover { filter: brightness(1.15); }
      `}</style>

      {/* Sidebar */}
      <aside style={{
        width: 240, flexShrink: 0, background: 'rgba(2,6,23,0.95)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', flexDirection: 'column', padding: '24px 12px',
        backdropFilter: 'blur(20px)', position: 'sticky', top: 0, height: '100vh',
      }}>
        {/* Brand */}
        <div style={{ padding: '4px 10px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', marginBottom: 16 }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#FFB7C5', letterSpacing: '-0.3px' }}>TrustChain</div>
          <div style={{ fontSize: 9, letterSpacing: '0.12em', color: '#514345', marginTop: 2, textTransform: 'uppercase' }}>Intelligence-Driven Gov</div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {navItems.map(item => (
            <button key={item.id} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 10,
              fontSize: 13, fontWeight: item.active ? 700 : 500, cursor: 'pointer', border: 'none',
              background: item.active ? 'rgba(255,183,197,0.1)' : 'transparent',
              color: item.active ? '#FFB7C5' : '#9e8c8f',
              position: 'relative', textAlign: 'left', width: '100%',
              borderLeft: item.active ? '3px solid #FFB7C5' : '3px solid transparent',
              transition: 'all 0.15s',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* User */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '10px 10px',
          borderRadius: 10, background: 'rgba(255,255,255,0.04)',
          borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 16, marginTop: 12,
        }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,183,197,0.15)', border: '1.5px solid rgba(255,183,197,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#FFB7C5' }}>person</span>
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#e0e3e5' }}>admin</div>
            <div style={{ fontSize: 10, color: '#514345' }}>Admin Role</div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div style={{ flex: 1, overflow: 'auto' }}>

        {/* Topbar */}
        <header style={{
          height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 28px', borderBottom: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(2,6,23,0.85)', backdropFilter: 'blur(20px)',
          position: 'sticky', top: 0, zIndex: 10,
        }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#e0e3e5' }}>Intelligence Overview</div>
            <div style={{ fontSize: 11, color: '#514345' }}>Real-time fund disbursement monitoring</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ fontSize: 11, padding: '4px 10px', borderRadius: 20, background: 'rgba(77,224,130,0.08)', border: '1px solid rgba(77,224,130,0.2)', color: '#4de082', display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#4de082', display: 'inline-block', animation: 'pulse 2s infinite' }}></span>
              Chain Valid
            </div>
            <button style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: '5px 7px', cursor: 'pointer', color: '#9e8c8f' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 18, display: 'block' }}>notifications</span>
            </button>
          </div>
        </header>

        <main style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* Stats Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }} className="fade-up">
            {stats.map((s, i) => (
              <div key={i} style={{
                background: 'rgba(29,32,34,0.6)', borderRadius: 14, padding: '18px 20px',
                border: '1px solid rgba(255,255,255,0.07)',
                boxShadow: `0 4px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)`,
                position: 'relative', overflow: 'hidden',
              }}>
                {/* Top accent bar */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${s.color}, transparent)`, borderRadius: '14px 14px 0 0' }} />
                {/* Ambient glow */}
                <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: s.glow, filter: 'blur(30px)', pointerEvents: 'none' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                  <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#9e8c8f' }}>{s.label}</div>
                  <div style={{ width: 30, height: 30, borderRadius: 8, background: `rgba(${s.color === '#FFB7C5' ? '255,183,197' : s.color === '#4de082' ? '77,224,130' : s.color === '#ffb4ab' ? '255,180,171' : '190,198,224'},0.1)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 15, color: s.color }}>{s.icon}</span>
                  </div>
                </div>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#e0e3e5', letterSpacing: '-0.5px', lineHeight: 1 }}>{s.value}</div>
                <div style={{ marginTop: 8, fontSize: 11, color: i === 2 ? '#4de082' : s.color }}>{s.delta} vs last month</div>
              </div>
            ))}
          </div>

          {/* Main grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 18 }}>

            {/* Left col */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

              {/* Chart card */}
              <div style={{ background: 'rgba(29,32,34,0.6)', borderRadius: 14, padding: '22px 24px', border: '1px solid rgba(255,255,255,0.07)', boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#e0e3e5' }}>Fund Distribution</div>
                    <div style={{ fontSize: 11, color: '#514345', marginTop: 2 }}>Disbursement by scheme type · 30 days</div>
                  </div>
                  <div style={{ fontSize: 11, padding: '4px 10px', borderRadius: 8, background: 'rgba(255,183,197,0.08)', border: '1px solid rgba(255,183,197,0.15)', color: '#FFB7C5' }}>+14.2% Vol</div>
                </div>

                {/* Chart */}
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 140, borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: 12, position: 'relative' }}>
                  {/* Y-axis lines */}
                  {[25, 50, 75, 100].map(v => (
                    <div key={v} style={{ position: 'absolute', left: 0, right: 0, bottom: `${v}%`, borderTop: '1px solid rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
                  ))}
                  {chartBars.map((b, i) => (
                    <div key={i} className="bar-hover" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                      <div style={{ fontSize: 9, color: '#9e8c8f', fontWeight: 600 }}>{b.pct}%</div>
                      <div style={{
                        width: '100%', height: `${b.pct}%`,
                        background: `linear-gradient(180deg, ${b.color} 0%, ${b.color}55 100%)`,
                        borderRadius: '5px 5px 2px 2px',
                        boxShadow: `0 0 12px ${b.color}30`,
                        cursor: 'pointer', transition: 'all 0.2s',
                        border: `1px solid ${b.color}30`,
                      }} />
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                  {chartBars.map((b, i) => (
                    <div key={i} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: b.color, flexShrink: 0 }} />
                      <div style={{ fontSize: 9, color: '#9e8c8f', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent transactions */}
              <div style={{ background: 'rgba(29,32,34,0.6)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.07)', boxShadow: '0 4px 24px rgba(0,0,0,0.3)', overflow: 'hidden' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 22px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#e0e3e5' }}>Recent Transactions</div>
                  <button style={{ fontSize: 11, color: '#FFB7C5', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                    View All <span className="material-symbols-outlined" style={{ fontSize: 13 }}>arrow_forward</span>
                  </button>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr>
                      {['Beneficiary', 'Scheme', 'Amount', 'Risk', 'Status', 'Time'].map(h => (
                        <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 10, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#514345', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {txns.map((t, i) => {
                      const ss = statusStyle(t.status);
                      return (
                        <tr key={i} style={{ borderBottom: i < txns.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none', cursor: 'pointer' }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.02)'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                          <td style={{ padding: '11px 14px', color: '#e0e3e5', fontWeight: 600 }}>{t.name}</td>
                          <td style={{ padding: '11px 14px', color: '#9e8c8f' }}>{t.scheme}</td>
                          <td style={{ padding: '11px 14px', color: '#e0e3e5', fontWeight: 700 }}>{t.amount}</td>
                          <td style={{ padding: '11px 14px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <div style={{ width: 48, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.08)' }}>
                                <div style={{ width: `${t.risk * 100}%`, height: '100%', borderRadius: 2, background: riskColor(t.risk) }} />
                              </div>
                              <span style={{ fontSize: 10, color: riskColor(t.risk) }}>{Math.round(t.risk * 100)}%</span>
                            </div>
                          </td>
                          <td style={{ padding: '11px 14px' }}>
                            <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 20, background: ss.bg, border: `1px solid ${ss.border}`, color: ss.color }}>{t.status}</span>
                          </td>
                          <td style={{ padding: '11px 14px', color: '#514345', fontSize: 11 }}>{t.time}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

              {/* Chain integrity */}
              <div style={{ background: 'rgba(29,32,34,0.6)', borderRadius: 14, padding: '18px 20px', border: '1px solid rgba(255,255,255,0.07)', boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 17, color: '#FFB7C5' }}>link</span>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#e0e3e5' }}>Chain Integrity</div>
                  <div style={{ marginLeft: 'auto', width: 7, height: 7, borderRadius: '50%', background: '#4de082', animation: 'pulse 2s infinite', boxShadow: '0 0 6px #4de082' }} />
                </div>
                {[
                  { label: 'Status', value: 'Valid ✓', color: '#4de082' },
                  { label: 'Head Hash', value: 'a3f8c2d1…', color: '#e0e3e5' },
                  { label: 'Total Blocks', value: '2,847', color: '#e0e3e5' },
                  { label: 'Last Verified', value: '2m ago', color: '#9e8c8f' },
                ].map((row, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                    <span style={{ fontSize: 11, color: '#9e8c8f' }}>{row.label}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, fontFamily: 'monospace', color: row.color }}>{row.value}</span>
                  </div>
                ))}
              </div>

              {/* AI detector */}
              <div style={{ background: 'linear-gradient(135deg, rgba(255,183,197,0.06), rgba(77,224,130,0.04))', borderRadius: 14, padding: '18px 20px', border: '1px solid rgba(77,224,130,0.1)', boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 17, color: '#4de082' }}>smart_toy</span>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#e0e3e5' }}>AI Anomaly Detector</div>
                </div>
                {[
                  { label: 'Model', value: 'Isolation Forest v2', special: false },
                  { label: 'Precision', value: '97.3%', special: true },
                  { label: 'Recall', value: '94.8%', special: true },
                  { label: 'Status', value: 'Active', special: true },
                ].map((row, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                    <span style={{ fontSize: 11, color: '#9e8c8f' }}>{row.label}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: row.special ? '#4de082' : '#e0e3e5', fontFamily: i === 0 ? 'monospace' : 'inherit' }}>{row.value}</span>
                  </div>
                ))}
              </div>

              {/* Polygon anchor */}
              <div style={{ background: 'rgba(29,32,34,0.6)', borderRadius: 14, padding: '18px 20px', border: '1px solid rgba(255,255,255,0.07)', boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 17, color: '#bec6e0' }}>hub</span>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#e0e3e5' }}>Polygon Anchor</div>
                </div>
                {[
                  { label: 'Network', value: 'Mumbai Testnet', color: '#e0e3e5' },
                  { label: 'Gas Price', value: '32 Gwei', color: '#e0e3e5' },
                  { label: 'Last Tx', value: '0x4f2a…c8d3', color: '#bec6e0' },
                  { label: 'Mode', value: 'Simulation', color: '#f0c060' },
                ].map((row, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                    <span style={{ fontSize: 11, color: '#9e8c8f' }}>{row.label}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, fontFamily: i === 2 ? 'monospace' : 'inherit', color: row.color }}>{row.value}</span>
                  </div>
                ))}
                <button style={{ marginTop: 12, width: '100%', padding: '8px', borderRadius: 8, background: 'rgba(190,198,224,0.08)', border: '1px solid rgba(190,198,224,0.15)', color: '#bec6e0', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>bolt</span>
                  Trigger Anchor
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
