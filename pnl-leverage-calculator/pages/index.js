import { useState, useMemo } from 'react'

export default function PnlLeverageCalculator() {
  const [side, setSide] = useState('long') // 'long' or 'short'
  const [account, setAccount] = useState(1000)
  const [riskPercent, setRiskPercent] = useState(1) // percent of account to risk
  const [leverage, setLeverage] = useState(5)
  const [entry, setEntry] = useState(30000)
  const [stop, setStop] = useState(29700)
  const [target, setTarget] = useState(31000)

  const toNum = v => {
    const n = parseFloat(String(v).replace(/,/g, ''))
    return Number.isFinite(n) ? n : 0
  }

  const inputs = {
    side, account: toNum(account), riskPercent: toNum(riskPercent), leverage: toNum(leverage), entry: toNum(entry), stop: toNum(stop), target: toNum(target)
  }

  const results = useMemo(() => {
    const { side, account, riskPercent, leverage, entry, stop, target } = inputs
    const riskAmount = (account * (riskPercent / 100))
    const stopDistance = Math.abs(entry - stop)
    const targetDistance = Math.abs(target - entry)
    let positionUnits = 0
    let positionValue = 0
    let marginRequired = 0
    if (stopDistance > 0) {
      positionUnits = riskAmount / stopDistance
      positionValue = positionUnits * entry
      marginRequired = positionValue / (leverage || 1)
    }
    const profitIfTarget = (side === 'long' ? (target - entry) : (entry - target)) * positionUnits
    function r(x) { return Math.round((x + Number.EPSILON) * 100) / 100 }
    return {
      riskAmount: r(riskAmount),
      stopDistance: r(stopDistance),
      targetDistance: r(targetDistance),
      positionUnits: r(positionUnits),
      positionValue: r(positionValue),
      marginRequired: r(marginRequired),
      profitIfTarget: r(profitIfTarget)
    }
  }, [inputs.side, inputs.account, inputs.riskPercent, inputs.leverage, inputs.entry, inputs.stop, inputs.target])

  function handleCopy(text) {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-lg p-6">
        <h1 className="text-2xl font-semibold mb-4">PNL & Leverage Calculator</h1>
        <p className="text-sm text-slate-500 mb-6">Supports both <strong>Long</strong> and <strong>Short</strong> positions. Enter values and see calculated position size, margin, and potential profit.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Side</label>
            <div className="flex gap-2">
              <button onClick={() => setSide('long')} className={`px-3 py-2 rounded ${side==='long' ? 'bg-slate-900 text-white' : 'bg-slate-100'}`}>Long</button>
              <button onClick={() => setSide('short')} className={`px-3 py-2 rounded ${side==='short' ? 'bg-slate-900 text-white' : 'bg-slate-100'}`}>Short</button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Account Balance</label>
            <input className="input" value={account} onChange={e=>setAccount(e.target.value)} />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Risk % of Account</label>
            <input className="input" value={riskPercent} onChange={e=>setRiskPercent(e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Leverage</label>
            <input className="input" value={leverage} onChange={e=>setLeverage(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Entry Price</label>
            <input className="input" value={entry} onChange={e=>setEntry(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Stop Price</label>
            <input className="input" value={stop} onChange={e=>setStop(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Target Price</label>
            <input className="input" value={target} onChange={e=>setTarget(e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-slate-50 p-4 rounded">
            <div className="text-sm text-slate-500">Risk Amount</div>
            <div className="text-lg font-medium">{results.riskAmount}</div>
          </div>

          <div className="bg-slate-50 p-4 rounded">
            <div className="text-sm text-slate-500">Position Units</div>
            <div className="text-lg font-medium">{results.positionUnits}</div>
          </div>

          <div className="bg-slate-50 p-4 rounded">
            <div className="text-sm text-slate-500">Margin Required</div>
            <div className="text-lg font-medium">{results.marginRequired}</div>
          </div>
        </div>

        <div className="mt-4 bg-white p-4 rounded border">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs text-slate-500">Profit if target reached</div>
              <div className="text-xl font-semibold">{results.profitIfTarget}</div>
            </div>
            <div className="space-y-2">
              <button onClick={()=>handleCopy(JSON.stringify(results, null, 2))} className="px-3 py-2 border rounded">Copy JSON</button>
            </div>
          </div>

          <div className="mt-3 text-sm text-slate-600">
            <strong>Note:</strong> For <em>long</em> positions profit is positive when target &gt; entry. For <em>short</em> positions profit is positive when target &lt; entry. This tool calculates position size such that the loss at the stop equals the chosen risk % of account.
          </div>
        </div>

        <div className="mt-6 text-sm text-slate-500">
          <strong>Quick tips:</strong>
          <ul className="list-disc pl-5 mt-2">
            <li>Make sure stop distance is not zero.</li>
            <li>Leverage increases margin efficiency but not the absolute risk amount used in calculation; risk amount always equals Risk% * Account.</li>
            <li>Double-check exchange-specific liquidation mechanics; this calculator provides position sizing and PnL estimates only.</li>
          </ul>
        </div>

      </div>
    </div>
  )
}
