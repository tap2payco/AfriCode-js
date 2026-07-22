import { html, Layout } from '@africode/core';

export function loader() {
  return { title: 'AfriCode Dashboard Starter' };
}

export default function DashboardPage({ data }) {
  return Layout({
    title: data?.title || 'AfriCode Dashboard Starter',
    children: html`
      <main class="dashboard-shell">
        <section class="topbar">
          <div>
            <span class="eyebrow">AfriCode Dashboard Starter</span>
            <h1>Operations overview</h1>
          </div>
          <button class="button" id="theme-toggle" type="button">Toggle theme</button>
        </section>

        <section class="grid">
          <div>
            <section class="metrics" id="metrics"></section>
            <section class="panel" style="margin-top: 16px;">
              <h2>Weekly signal</h2>
              <div class="chart" id="chart" aria-label="Weekly analytics chart"></div>
            </section>
          </div>

          <aside class="panel">
            <h2>Activity</h2>
            <div class="activity-list" id="activity-list"></div>
          </aside>
        </section>
      </main>

      <script type="module">
        const formatMetric = (metric) => {
          if (metric.unit === 'USD') return '$' + Number(metric.value).toLocaleString('en-US');
          if (metric.unit === 'percent') return Number(metric.value).toFixed(1) + '%';
          return Number(metric.value).toLocaleString('en-US');
        };

        function renderMetrics(metrics) {
          const root = document.querySelector('#metrics');
          root.replaceChildren(...metrics.map((metric) => {
            const card = document.createElement('article');
            const label = document.createElement('span');
            const value = document.createElement('strong');
            const trend = document.createElement('span');

            card.className = 'metric';
            label.className = 'label';
            value.className = 'value';
            trend.className = metric.change >= 0 ? 'trend good' : 'trend bad';
            label.textContent = metric.label;
            value.textContent = formatMetric(metric);
            trend.textContent = (metric.change >= 0 ? '+' : '') + metric.change + '%';

            card.append(label, value, trend);
            return card;
          }));
        }

        function renderActivity(items) {
          const root = document.querySelector('#activity-list');
          root.replaceChildren(...items.map((item) => {
            const row = document.createElement('article');
            const title = document.createElement('strong');
            const meta = document.createElement('span');

            row.className = 'activity-row';
            meta.className = 'meta';
            title.textContent = item.title;
            meta.textContent = item.status + ' - ' + new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            row.append(title, meta);
            return row;
          }));
        }

        function renderChart(metrics) {
          const values = [42, 58, 51, 66, 72, 69, 84];
          const root = document.querySelector('#chart');
          root.replaceChildren(...values.map((value) => {
            const bar = document.createElement('div');
            bar.className = 'bar';
            bar.style.height = value + '%';
            bar.title = value + '%';
            return bar;
          }));
        }

        async function loadAnalytics() {
          const response = await fetch('/api/analytics');
          const data = await response.json();
          renderMetrics(data.metrics);
          renderActivity(data.activity);
          renderChart(data.metrics);
        }

        document.querySelector('#theme-toggle').addEventListener('click', () => {
          const root = document.documentElement;
          root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        });

        loadAnalytics();
      </script>
    `
  });
}
