/**
 * Demo page for the new AfriNavDrawer component
 */
import { Layout } from '../core/html.js';

export default function NavDrawerDemo({ title = 'Navigation Drawer Demo', request: _request }) {
  return Layout({
    title: title,
    children: `
      <div style="padding: 2rem;">
        <h1>Navigation Drawer Component Demo</h1>
        
        <div style="margin-bottom: 2rem;">
          <button id="openDrawerBtn" onclick="openDrawer()">Open Left Drawer</button>
          <button id="openRightDrawerBtn" onclick="openRightDrawer()" style="margin-left: 1rem;">Open Right Drawer</button>
          <button id="openOverlayDrawerBtn" onclick="openOverlayDrawer()" style="margin-left: 1rem;">Open Overlay Drawer</button>
        </div>
        
        <p>This page demonstrates the new <code>&lt;af-nav-drawer&gt;</code> component.</p>
        <p>The navigation drawer provides a responsive sidebar for mobile and desktop navigation.</p>
        
        <!-- Left Navigation Drawer -->
        <af-nav-drawer id="leftDrawer" position="left" width="300px">
          <span slot="title">Main Menu</span>
          <div slot="content">
            <a href="/" class="nav-item active">Home</a>
            <a href="/about" class="nav-item">About</a>
            <a href="/services" class="nav-item">Services</a>
            <a href="/products" class="nav-item">Products</a>
            <a href="/contact" class="nav-item">Contact</a>
            <hr style="margin: 1rem 0;" />
            <a href="/settings" class="nav-item">Settings</a>
            <a href="/profile" class="nav-item">Profile</a>
            <a href="/logout" class="nav-item">Logout</a>
          </div>
        </af-nav-drawer>
        
        <!-- Right Navigation Drawer -->
        <af-nav-drawer id="rightDrawer" position="right" width="280px">
          <span slot="title">Quick Links</span>
          <div slot="content">
            <a href="/dashboard" class="nav-item">Dashboard</a>
            <a href="/analytics" class="nav-item">Analytics</a>
            <a href="/reports" class="nav-item">Reports</a>
            <a href="/notifications" class="nav-item">Notifications</a>
          </div>
        </af-nav-drawer>
        
        <!-- Overlay Navigation Drawer -->
        <af-nav-drawer id="overlayDrawer" position="left" width="320px" overlay>
          <span slot="title">Settings Menu</span>
          <div slot="content">
            <a href="/account" class="nav-item">Account Settings</a>
            <a href="/privacy" class="nav-item">Privacy</a>
            <a href="/security" class="nav-item">Security</a>
            <a href="/notifications" class="nav-item">Notification Preferences</a>
            <a href="/billing" class="nav-item">Billing</a>
          </div>
        </af-nav-drawer>
      </div>
      
      <script>
        function openDrawer() {
          document.getElementById('leftDrawer').open();
        }
        
        function openRightDrawer() {
          document.getElementById('rightDrawer').open();
        }
        
        function openOverlayDrawer() {
          document.getElementById('overlayDrawer').open();
        }
        
        // Close drawers with Escape key
        document.addEventListener('keydown', function(e) {
          if (e.key === 'Escape') {
            document.querySelectorAll('af-nav-drawer[open]').forEach(drawer => {
              drawer.close();
            });
          }
        });
      </script>
    `
  });
}