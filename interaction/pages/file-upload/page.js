// File Upload sayfasının playground'u. Live: gerçek sürükle bırak; diğer state'ler Figma'daki varyantlar.
const UP_STATES = ['Default', 'Hover', 'Drag Over', 'Error', 'Disabled'];
const ICONS = { key: 'Icon', type: 'select', options: ['FrameCorners', 'Folders', 'Check', 'Warning'], default: 'FrameCorners', iconOptions: true };
TDS.playground('#app', {
  title: 'File Upload',
  components: [
    {
      name: 'upload', label: 'Upload',
      controls: [
        { key: 'State', type: 'select', options: ['Live', ...UP_STATES, 'Uploading', 'Uploaded', 'Uploaded Hover', 'Uploaded Drag Over'], default: 'Live' },
        { key: 'Ratio', type: 'select', options: ['16:9', '3:1', '4:3', '1:1', '9:16'], default: '16:9', label: 'Ratio (required)' },
        { key: 'Title', type: 'text', default: 'Drop files here or', when: (s) => ['Live', 'Default', 'Hover', 'Disabled'].includes(s.State) },
        { key: 'Error Message', type: 'text', default: 'This file format is not supported', when: (s) => ['Live', 'Error'].includes(s.State) },
        { key: 'Progress', type: 'text', default: '50%', when: (s) => s.State === 'Uploading' },
        { key: 'Actions', type: 'bool', default: true, when: (s) => ['Live', 'Default', 'Hover', 'Error', 'Disabled'].includes(s.State) },
        { key: 'Show AssetHQ', type: 'bool', default: true, when: (s) => s.Actions && ['Live', 'Default', 'Hover', 'Error', 'Disabled'].includes(s.State) },
        { key: 'Show Source', type: 'bool', default: false, when: (s) => ['Uploaded', 'Uploaded Hover'].includes(s.State) },
        { key: 'Show Fit / Fill', type: 'bool', default: false, when: (s) => ['Uploaded', 'Uploaded Hover'].includes(s.State) },
      ],
    },
    { name: 'upload-illustration', label: 'Upload Illustration', controls: [{ key: 'State', type: 'select', options: UP_STATES, default: 'Default' }] },
    { name: 'upload-loop', label: 'Upload Loop', controls: [] },
    { name: 'file-sheet', label: 'File Sheet', controls: [
      { key: 'Type', type: 'select', options: ['Image', 'Video', 'Audio', 'Archive', 'Code', 'Document', 'Other'], default: 'Image' },
      { key: 'State', type: 'select', options: ['Default', 'Active'], default: 'Default' },
    ] },
    { name: 'upload-badge', label: 'Upload Badge', controls: [
      { key: 'Tone', type: 'select', options: ['Neutral', 'Success', 'Warning', 'Danger', 'Info'], default: 'Neutral' },
      { key: 'Label', type: 'text', default: '16:9' },
      { key: 'Show icon', type: 'bool', default: true },
      ICONS,
    ] },
  ],
});
