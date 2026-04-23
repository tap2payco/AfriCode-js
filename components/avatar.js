/**
 * AfriCode Avatar Component
 * 
 * User profile images and initials with status indicators.
 * Suitable for: User profiles, Comments, Team members, Chat
 * 
 * @module components/avatar
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriAvatar extends AfriCodeComponent {
    static get observedAttributes() {
        return ['src', 'name', 'size', 'status', 'theme'];
    }

    constructor() {
        super();
        this.render();
    }

    attributeChangedCallback() {
        this.render();
    }

    _getInitials(name) {
        if (!name) {return '?';}
        const parts = name.trim().split(' ');
        if (parts.length >= 2) {
            return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    }

    render() {
        const src = this.getAttribute('src');
        const name = this.getAttribute('name') || '';
        const size = this.getAttribute('size') || 'md';
        const status = this.getAttribute('status');
        const theme = this.getAttribute('theme') || 'tanzania';

        const themes = {
            tanzania: '#1EB53A',
            maasai: '#FF0000',
            ndebele: '#4169E1',
            gold: '#FCD116'
        };
        const bgColor = themes[theme] || themes.tanzania;

        const sizes = {
            sm: { size: '32px', font: '12px', status: '8px' },
            md: { size: '44px', font: '16px', status: '10px' },
            lg: { size: '64px', font: '22px', status: '14px' },
            xl: { size: '96px', font: '32px', status: '18px' }
        };
        const s = sizes[size] || sizes.md;

        const statusColors = {
            online: '#28a745',
            offline: '#6c757d',
            busy: '#dc3545',
            away: '#ffc107'
        };

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: inline-block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .avatar {
          position: relative;
          width: ${s.size};
          height: ${s.size};
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: ${bgColor};
          color: white;
          font-weight: 600;
          font-size: ${s.font};
          overflow: hidden;
        }

        .avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .status {
          position: absolute;
          bottom: 0;
          right: 0;
          width: ${s.status};
          height: ${s.status};
          border-radius: 50%;
          border: 2px solid white;
          background: ${status ? statusColors[status] || statusColors.offline : 'transparent'};
        }
      </style>

      <div class="avatar" title="${name}">
        ${src
                ? `<img src="${src}" alt="${name}" />`
                : this._getInitials(name)
            }
        ${status ? '<span class="status"></span>' : ''}
      </div>
    `;
    }
}

registerComponent('af-avatar', AfriAvatar);
export default AfriAvatar;
