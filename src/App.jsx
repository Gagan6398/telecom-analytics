import React, { useEffect, useState } from 'react'
import Plot from 'react-plotly.js'

function linearSlope(xs, ys) {
  const n = xs.length
  const meanX = xs.reduce((a, b) => a + b, 0) / n
  const meanY = ys.reduce((a, b) => a + b, 0) / n
  let num = 0
  let den = 0
  for (let i = 0; i < n; i++) {
    num += (xs[i] - meanX) * (ys[i] - meanY)
    den += (xs[i] - meanX) * (xs[i] - meanX)
  }
  if (den === 0) return 0
  return num / den
}

function pearson(x, y) {
  const n = x.length
  const meanX = x.reduce((a, b) => a + b, 0) / n
  const meanY = y.reduce((a, b) => a + b, 0) / n
  let num = 0
  let denx = 0
  let deny = 0
  for (let i = 0; i < n; i++) {
    const dx = x[i] - meanX
    const dy = y[i] - meanY
    num += dx * dy
    denx += dx * dx
    deny += dy * dy
  }
  const den = Math.sqrt(denx * deny)
  return den === 0 ? 0 : num / den
}

function generateData(customersCount = 12, monthsCount = 18) {
  const months = []
  const now = new Date()
  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push(d.toISOString().slice(0, 7))
  }
  const customers = []
  for (let i = 0; i < customersCount; i++) {
    const baseline = 200 + Math.round(Math.random() * 800)
    const trend = -15 + Math.random() * 50
    const usage = []
    for (let m = 0; m < monthsCount; m++) {
      const noise = (Math.random() - 0.5) * baseline * 0.15
      const val = Math.max(0, baseline + trend * m + noise)
      usage.push(Math.round(val))
    }
    customers.push({ id: 'C' + (i + 1), usage })
  }
  const customersProcessed = customers.map(c => {
    const x = c.usage.map((_, idx) => idx)
    const slope = linearSlope(x, c.usage)
    const avg = c.usage.reduce((a, b) => a + b, 0) / c.usage.length
    const last = c.usage[c.usage.length - 1]
    const churn = slope < -5 && last < avg * 0.85
    return { ...c, slope, avg, churn: churn ? 1 : 0 }
  })
  return { months, customers: customersProcessed }
}

export default function App() {
  const [data, setData] = useState(null)
  useEffect(() => {
    const d = generateData(12, 18)
    const months = d.months
    const agg = months.map((_, mi) => d.customers.reduce((sum, c) => sum + c.usage[mi], 0))
    const slopes = d.customers.map(c => c.slope)
    const churns = d.customers.map(c => c.churn)
    const corr = pearson(slopes, churns)
    const slopesMin = Math.min(...slopes)
    const slopesMax = Math.max(...slopes)
    const avgMin = Math.min(...d.customers.map(c => c.avg))
    const avgMax = Math.max(...d.customers.map(c => c.avg))
    const customers = d.customers.map(c => {
      const normSlope = (c.slope - slopesMin) / (slopesMax - slopesMin || 1)
      const normAvg = (c.avg - avgMin) / (avgMax - avgMin || 1)
      const risk = (1 - normSlope) * 0.6 + (1 - normAvg) * 0.4
      const action = risk > 0.65 ? 'Offer targeted retention bundle' : risk > 0.45 ? 'Send engagement campaign' : 'Upsell data plan'
      return { ...c, normSlope, normAvg, risk, action }
    })
    customers.sort((a, b) => b.risk - a.risk)
    setData({ months, agg, customers, corr })
  }, [])

  if (!data) return <div className="loading">Generating sample dataset…</div>
  return (
    <div className="container">
      <h1>Telecom Data Growth & Churn Risk Analysis</h1>
      <p>
        Correlation between customer data usage growth slope and churn: <strong>{data.corr.toFixed(3)}</strong>
      </p>
      <div className="grid">
        <div className="card">
          <h3>Aggregate Data Usage</h3>
          <Plot
            data={[{ x: data.months, y: data.agg, type: 'scatter', mode: 'lines+markers', marker: { color: '#1f77b4' } }]}
            layout={{ width: 600, height: 300, margin: { l: 40, r: 20, t: 20, b: 40 } }}
            style={{ width: '100%' }}
          />
        </div>
        <div className="card">
          <h3>Slope vs Churn</h3>
          <Plot
            data={[{
              x: data.customers.map(c => c.slope),
              y: data.customers.map(c => c.churn),
              text: data.customers.map(c => c.id),
              mode: 'markers',
              type: 'scatter',
              marker: { size: 12, color: data.customers.map(c => (c.churn ? '#d62728' : '#2ca02c')) }
            }]}
            layout={{ width: 600, height: 300, yaxis: { tickvals: [0, 1], ticktext: ['No', 'Yes'] }, margin: { l: 40, r: 20, t: 20, b: 40 } }}
            style={{ width: '100%' }}
          />
        </div>
      </div>
      <div className="card">
        <h3>Top At-Risk Customers</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Avg Usage</th>
              <th>Slope</th>
              <th>Risk</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {data.customers.slice(0, 8).map(c => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{Math.round(c.avg)} MB</td>
                <td>{c.slope.toFixed(1)}</td>
                <td>{(c.risk * 100).toFixed(0)}%</td>
                <td>{c.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <h3>Suggested Actions</h3>
        <ul>
          <li>Offer temporary data bundles to customers with falling usage to incentivize continued usage.</li>
          <li>Segment customers by growth trend and tailor upsell/retention offers.</li>
          <li>Send targeted engagement campaigns to at-risk customers identified above.</li>
          <li>Monitor usage trends monthly and adjust promotions accordingly.</li>
        </ul>
      </div>
    </div>
  )
}
