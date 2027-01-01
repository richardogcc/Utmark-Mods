// Original marine catalogue insignia, CC0 1.0.
// From the mods repository with the wiki dependencies installed, run node art/sea_marks.cjs.
const sharp = require('../wiki/node_modules/sharp');
const {join} = require('node:path');
const gold = '#e6bb76', foam = '#f2efdb', sea = '#83c6bc', ink = '#102f40';
const plates = {
  jormungandr: `
    <path d="M37 152C49 107 80 61 113 113L143 150L121 156C80 91 67 95 37 152Z" fill="${foam}"/>
    <path d="M92 154C121 125 142 44 185 90Q204 108 215 147L189 139C161 65 144 123 119 155Z" fill="${sea}"/>
    <path d="M121 105L120 85L134 91L139 69L149 80L164 58L169 77L187 69L185 86Q147 68 121 105" fill="${gold}"/>
    <path d="M54 115L64 110L66 104M72 99L83 101L88 96M90 105L98 111L106 110M144 106L154 106L159 98M161 92L171 99L178 96" fill="none" stroke="${ink}" stroke-width="3"/>`,
  kraken: `
    <path d="M55 158C90 126 36 96 69 77C81 69 96 83 84 92C90 79 66 79 75 100C83 121 106 124 90 155Z" fill="${sea}"/>
    <path d="M93 159C129 134 88 71 133 55C174 43 171 105 145 85C168 86 149 53 131 78C114 100 169 127 129 158Z" fill="${foam}"/>
    <path d="M140 160Q145 125 178 113C204 103 184 86 176 98C183 72 224 106 191 128Q175 139 175 155Z" fill="${gold}"/>
    <g fill="${ink}"><circle cx="119" cy="90" r="3"/><circle cx="122" cy="105" r="4"/><circle cx="127" cy="122" r="5"/><circle cx="125" cy="142" r="6"/></g>`,
  white_whale: `
    <path fill="${foam}" d="M56 126Q82 90 112 86L126 89Q135 81 163 77Q177 74 190 57Q188 97 164 112L142 128Q134 145 143 163L122 161Q103 120 89 119Q70 115 56 126Z"/>
    <path fill="${sea}" d="M60 121Q89 93 118 106Q90 99 60 121M137 119Q160 110 182 79Q168 110 137 119"/>
    <path fill="${ink}" d="M111 128Q129 135 137 121Q133 141 111 128M116 139Q128 144 135 136Q134 151 116 139"/>
    <path fill="${gold}" d="M92 52A15 15 0 1 0 111 68A19 19 0 1 1 92 52"/> `,
  northern_seas: `
    <path fill="${foam}" d="M43 143L57 132Q64 103 107 94Q124 90 122 67Q138 71 143 92Q174 99 193 142Q202 135 218 144Q202 145 198 152Q201 160 194 171Q192 154 182 151Q161 122 119 125Q120 139 138 146Q114 148 99 131Q81 131 68 139L46 147Z"/>
    <path fill="${sea}" d="M57 132Q75 91 137 97Q93 100 82 122Z"/>
    <path fill="${gold}" d="M119 115Q169 103 190 150Q165 122 119 115"/>
    <circle cx="73" cy="128" r="3" fill="${ink}"/>
    <path fill="${gold}" d="M83 56L87 69L99 72L87 76L83 89L80 76L67 72L80 69Z"/> `
};
async function paint() {
  for (const [id, animal] of Object.entries(plates)) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(id)) continue;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="768" viewBox="0 0 256 256">
      <circle cx="128" cy="128" r="125" fill="${ink}"/>
      <g fill="none" stroke="${gold}"><circle cx="128" cy="128" r="120" stroke-width="4"/>
        <circle cx="128" cy="128" r="110" stroke-dasharray="1 9" stroke-width="4"/></g>
      ${animal}
      <path d="M55 170Q82 163 106 169T152 170T197 169Q176 168 153 177T105 177T55 170Z" fill="${sea}"/>
      <path d="M79 188Q102 184 125 190T176 186Q153 200 126 197T79 188Z" fill="${gold}"/>
    </svg>`;
    await sharp(Buffer.from(svg)).resize(256).png().toFile(join(__dirname, '..', 'mods', id, 'media', 'icon.png'));
  }
}
paint().catch(error => { console.error(error); process.exitCode = 1; });
