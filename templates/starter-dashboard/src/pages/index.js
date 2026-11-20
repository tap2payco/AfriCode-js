import { html, Layout } from '@africode/core';

export function loader() {
  return { title: 'AfriCode Dashboard Starter' };
}

export default function DashboardPage({ data }) {
  return Layout({
    title: data?.title || 'AfriCode Dashboard Starter',
    children: html`
      <af-dashboard-shell class="dashboard-shell">
        <af-dashboard-topbar
          slot="topbar"
          title="Operations overview"
          description="AfriCode Dashboard Starter"
        >
          <af-theme-toggle slot="actions"></af-theme-toggle>
        </af-dashboard-topbar>

        <section class="metrics" id="metrics" aria-label="Key metrics"></section>

        <div class="panels">
          <af-dashboard-card title="Weekly signal" variant="surface">
            <af-simple-chart
              id="chart"
              type="bar"
              data="[]"
              aria-label="Weekly analytics chart"
            ></af-simple-chart>
          </af-dashboard-card>

          <af-dashboard-activity-list
            id="activity-list"
            class="activity-list"
            title="Activity"
            empty-text="No recent activity available."
          ></af-dashboard-activity-list>
        </div>
      </af-dashboard-shell>

      <script type="module">
        const formatMetric = (metric) => {
          if (metric.unit === 'USD') return '$' + Number(metric.value).toLocaleString('en-US');
          if (metric.unit === 'percent') return Number(metric.value).toFixed(1) + '%';
          return Number(metric.value).toLocaleString('en-US');
        };

        // af-dashboard-metric is attribute-driven, so each row is one element with
        // attributes set. Nodes are built with createElement and textContent
        // only, never by assigning markup, since these values come from the API.
        function renderMetrics(metrics) {
          const root = document.querySelector('#metrics');
          root.replaceChildren(
            ...metrics.map((metric) => {
              const card = document.createElement('af-dashboard-metric');
              card.setAttribute('label', metric.label);
              card.setAttribute('value', formatMetric(metric));
              card.setAttribute('delta', (metric.change >= 0 ? '+' : '') + metric.change + '%');
              card.setAttribute('trend', metric.change >= 0 ? 'up' : 'down');
              return card;
            })
          );
        }

        function renderActivity(items) {
          const root = document.querySelector('#activity-list');
          root.replaceChildren(
            ...items.map((item) => {
              const row = document.createElement('article');
              const title = document.createElement('strong');
              const meta = document.createElement('af-badge');

              row.className = 'activity-row';
              title.textContent = item.title;
              meta.setAttribute('size', 'sm');
              meta.setAttribute(
                'variant',
                item.status === 'complete'
                  ? 'success'
                  : item.status === 'attention'
                    ? 'warning'
                    : 'info'
              );
              meta.textContent =
                item.status +
                ' - ' +
                new Date(item.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                });

              row.append(title, meta);
              return row;
            })
          );
        }

        function renderChart() {
          const values = [42, 58, 51, 66, 72, 69, 84];
          document.querySelector('#chart').setAttribute('data', JSON.stringify(values));
        }

        async function loadAnalytics() {
          const response = await fetch('/api/analytics');
          const data = await response.json();
          renderMetrics(data.metrics);
          renderActivity(data.activity);
          renderChart();
        }

        loadAnalytics();
      </script>
    `,
  });
}
