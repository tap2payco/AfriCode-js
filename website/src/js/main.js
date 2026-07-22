// AfriCode Website - Main JavaScript
import '@africode/core';

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initScrollAnimations();
  initPatternPreviews();
  initCodeHighlighting();
  initSmoothScrolling();
});

// Navigation drawer toggle
function initNavigation() {
  const navDrawer = document.querySelector('af-nav-drawer');
  const menuButton = document.querySelector('.menu-toggle');
  
  if (menuButton && navDrawer) {
    menuButton.addEventListener('click', () => {
      navDrawer.open();
    });
  }
  
  // Close drawer on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navDrawer.opened) {
      navDrawer.close();
    }
  });
}

// Scroll-triggered animations
function initScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  // Observe all sections
  document.querySelectorAll('section').forEach(section => {
    observer.observe(section);
  });
  
  // Observe feature cards
  document.querySelectorAll('.feature-card').forEach((card, index) => {
    card.style.animationDelay = `${index * 0.1}s`;
    observer.observe(card);
  });
}

// Generate pattern previews using AfriCode patterns
function initPatternPreviews() {
  const patternElements = document.querySelectorAll('.pattern-item[data-pattern]');
  
  patternElements.forEach(item => {
    const patternName = item.dataset.pattern;
    const preview = item.querySelector('.pattern-preview');
    
    if (preview && patternName) {
      // Patterns are already defined in CSS as SVG data URIs
      // Add hover effect
      item.addEventListener('mouseenter', () => {
        preview.style.transform = 'scale(1.05)';
        preview.style.transition = 'transform 0.3s ease';
      });
      
      item.addEventListener('mouseleave', () => {
        preview.style.transform = 'scale(1)';
      });
    }
  });
}

// Simple code syntax highlighting
function initCodeHighlighting() {
  const codeBlocks = document.querySelectorAll('pre code');
  
  codeBlocks.forEach(block => {
    // Basic syntax highlighting for HTML
    if (block.classList.contains('language-html')) {
      let html = block.innerHTML;
      
      // Highlight tags
      html = html.replace(/(&lt;\/?)([\w-]+)/g, '$1<span style="color: #C41E3A;">$2</span>');
      
      // Highlight attributes
      html = html.replace(/([\w-]+)(=)/g, '<span style="color: #D4AF37;">$1</span>$2');
      
      // Highlight strings
      html = html.replace(/(".*?")/g, '<span style="color: #2E7D32;">$1</span>');
      
      block.innerHTML = html;
    }
    
    // Basic syntax highlighting for bash
    if (block.classList.contains('language-bash')) {
      let bash = block.innerHTML;
      
      // Highlight commands
      bash = bash.replace(/^(\w+)/gm, '<span style="color: #D4AF37;">$1</span>');
      
      block.innerHTML = bash;
    }
  });
}

// Smooth scrolling for anchor links
function initSmoothScrolling() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
        
        // Update URL without jumping
        history.pushState(null, null, this.getAttribute('href'));
      }
    });
  });
}

// Stats counter animation
function animateCounters() {
  const stats = document.querySelectorAll('.stat-number');
  
  stats.forEach(stat => {
    const target = stat.textContent;
    const isNumber = !isNaN(parseInt(target));
    
    if (isNumber) {
      const finalValue = parseInt(target);
      let currentValue = 0;
      const increment = finalValue / 50;
      const duration = 1000;
      const stepTime = duration / 50;
      
      const counter = setInterval(() => {
        currentValue += increment;
        if (currentValue >= finalValue) {
          stat.textContent = target;
          clearInterval(counter);
        } else {
          stat.textContent = Math.floor(currentValue);
        }
      }, stepTime);
    }
  });
}

// Trigger counter animation when stats section is visible
const statsSection = document.querySelector('.hero-stats');
if (statsSection) {
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounters();
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  
  statsObserver.observe(statsSection);
}

// Add loading animation to buttons
document.querySelectorAll('af-button').forEach(button => {
  button.addEventListener('click', function() {
    this.setAttribute('loading', '');
    
    // Remove loading after 2 seconds (for demo)
    setTimeout(() => {
      this.removeAttribute('loading');
    }, 2000);
  });
});

// Parallax effect for hero background
window.addEventListener('scroll', () => {
  const scrolled = window.pageYOffset;
  const hero = document.querySelector('.hero-background');
  
  if (hero) {
    hero.style.transform = `translateY(${scrolled * 0.5}px)`;
  }
});

// Lazy loading for images (if any are added later)
if ('IntersectionObserver' in window) {
  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          imageObserver.unobserve(img);
        }
      }
    });
  });
  
  document.querySelectorAll('img[data-src]').forEach(img => {
    imageObserver.observe(img);
  });
}

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
  .animate-in {
    animation: fadeInUp 0.6s ease-out forwards;
  }
  
  section {
    opacity: 0;
    transform: translateY(30px);
  }
  
  section.animate-in {
    opacity: 1;
    transform: translateY(0);
    transition: opacity 0.6s ease-out, transform 0.6s ease-out;
  }
  
  .feature-card {
    opacity: 0;
  }
  
  .feature-card.animate-in {
    opacity: 1;
  }
`;
document.head.appendChild(style);

console.log('🌍 AfriCode Website initialized');
