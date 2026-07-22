# Advanced A2UI Widgets

This document covers the advanced A2UI widget types introduced in AfriCode v5.x. These components provide rich interactive experiences while maintaining the security and safety of the A2UI protocol.

## Chart Widget

The `chart` widget allows AI agents to visualize data in various chart formats.

### Properties
- `type`: Chart type ('bar', 'line', 'pie', 'doughnut', 'radar', 'polarArea', 'bubble', 'scatter')
- `data`: Array of data points to display
- `labels`: Array of labels for the data
- `title`: Optional chart title
- `options`: Additional chart configuration options

### Example
```javascript
{
  type: 'chart',
  props: {
    type: 'bar',
    title: 'Sales Report',
    labels: ['Jan', 'Feb', 'Mar', 'Apr'],
    data: [12, 19, 3, 5],
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  }
}
```

## Datatable Widget

The `datatable` widget displays structured data in a tabular format with optional sorting and filtering.

### Properties
- `columns`: Array of column definitions
- `rows`: Array of row data
- `title`: Optional table title
- `options`: Additional table configuration options

### Column Definition
- `key`: Property key in row data
- `title`: Display title for the column
- `sortable`: Boolean indicating if column is sortable
- `formatter`: Optional function to format cell content

### Example
```javascript
{
  type: 'datatable',
  props: {
    title: 'Customer List',
    columns: [
      { key: 'name', title: 'Name', sortable: true },
      { key: 'email', title: 'Email', sortable: true },
      { key: 'status', title: 'Status', sortable: false }
    ],
    rows: [
      { name: 'John Doe', email: 'john@example.com', status: 'Active' },
      { name: 'Jane Smith', email: 'jane@example.com', status: 'Inactive' }
    ]
  }
}
```

## Tabs Widget

The `tabs` widget creates a tabbed interface for organizing content.

### Properties
- `tabs`: Array of tab objects
- `activeTab`: Index of the initially active tab (default: 0)

### Tab Object
- `title`: Title of the tab
- `content`: Content to display when tab is active

### Example
```javascript
{
  type: 'tabs',
  props: {
    activeTab: 0,
    tabs: [
      {
        title: 'Overview',
        content: '<p>Overview content goes here</p>'
      },
      {
        title: 'Settings',
        content: '<p>Settings content goes here</p>'
      }
    ]
  }
}
```

## Accordion Widget

The `accordion` widget creates collapsible sections for organizing content hierarchically.

### Properties
- `items`: Array of accordion items

### Item Object
- `title`: Title of the accordion panel
- `content`: Content to display when panel is expanded

### Example
```javascript
{
  type: 'accordion',
  props: {
    items: [
      {
        title: 'Section 1',
        content: '<p>Content for section 1</p>'
      },
      {
        title: 'Section 2',
        content: '<p>Content for section 2</p>'
      }
    ]
  }
}
```

## Stepper Widget

The `stepper` widget displays multi-step processes with visual indication of progress.

### Properties
- `steps`: Array of step objects
- `currentStep`: Index of the current active step (default: 0)

### Step Object
- `title`: Title of the step

### Example
```javascript
{
  type: 'stepper',
  props: {
    currentStep: 1,
    steps: [
      { title: 'Personal Info' },
      { title: 'Payment' },
      { title: 'Confirmation' }
    ]
  }
}
```

## Dashboard Widget

The `dashboard-widget` creates a standardized dashboard component with optional actions.

### Properties
- `title`: Widget title
- `content`: Main content of the widget
- `type`: Widget type ('card', 'stat', 'chart', etc.) (default: 'card')
- `size`: Widget size ('small', 'medium', 'large') (default: 'medium')
- `actions`: Array of action buttons

### Action Object
- `label`: Button text
- `variant`: Button variant ('primary', 'secondary', 'danger', etc.)
- `onClick`: Click handler function

### Example
```javascript
{
  type: 'dashboard-widget',
  props: {
    title: 'Revenue',
    content: '$24,580',
    type: 'stat',
    size: 'medium',
    actions: [
      {
        label: 'View Details',
        variant: 'primary',
        onClick: () => console.log('View details clicked')
      }
    ]
  }
}
```

## Integration with AI Agents

AI agents can dynamically generate these widgets based on data analysis or user requests:

```javascript
// Example: AI generates a sales dashboard
function generateSalesDashboard(salesData) {
  return {
    type: 'dashboard-widget',
    props: {
      title: 'Sales Performance',
      content: {
        type: 'chart',
        props: {
          type: 'line',
          data: salesData.values,
          labels: salesData.labels
        }
      },
      actions: [
        {
          label: 'Export Data',
          onClick: () => exportSalesData(salesData)
        }
      ]
    }
  };
}
```

## Responsive Behavior

All advanced widgets are designed to be responsive and adapt to different screen sizes:

- Charts resize appropriately on mobile devices
- Datatables become horizontally scrollable on small screens
- Tabs may convert to dropdown menus on mobile
- Dashboard widgets rearrange in grid layouts

## Accessibility

Advanced widgets include accessibility features:

- Proper ARIA attributes
- Keyboard navigation support
- Screen reader compatibility
- High contrast mode support

## Performance Considerations

- Large datasets should be paginated for datatables
- Charts with many data points should be optimized
- Complex widget compositions should be rendered efficiently
- Lazy loading for off-screen widgets

## Error Handling

Widgets gracefully handle errors:

- Invalid data formats are sanitized
- Missing required properties use sensible defaults
- Network errors are handled with loading states
- User interactions are debounced where appropriate