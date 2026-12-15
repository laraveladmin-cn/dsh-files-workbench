window.__ModuleLoader__.load({
  id: 'dsh-files-workbench',
  factory(require) {
    const React = require('react')
    /* The host's own menus portal to document.body. Our options popover has
     * to do the same: a pane creates a stacking context, so a fixed child of
     * the pane still paints below the split divider and the sibling preview. */
    const ReactDOM = require('react-dom')
    const h = React.createElement
