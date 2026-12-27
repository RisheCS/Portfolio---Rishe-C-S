import { useEffect } from 'react'

export function usePortfolioMotion() {
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let observer: IntersectionObserver | undefined
    let frame = 0
    const timeline = document.querySelector<HTMLElement>('.timeline')
    const elements = Array.from(document.querySelectorAll<HTMLElement>(
      '.about-intro, .skill-group, .section-heading, .project-card, .timeline-item, .education-card, .contact-intro, .contact-form',
    ))

    function setupReveals() {
      observer?.disconnect()
      elements.forEach(element => element.classList.remove('reveal-ready', 'reveal-visible', 'timeline-active'))
      if (preference.matches || !('IntersectionObserver' in window)) return

      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible')
            if (entry.target.classList.contains('timeline-item')) entry.target.classList.add('timeline-active')
            observer?.unobserve(entry.target)
          }
        })
      }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' })

      elements.forEach(element => {
        // Keep content already on screen visible, including when loading a hash link.
        if (element.getBoundingClientRect().top > window.innerHeight - 24) {
          element.classList.add('reveal-ready')
        }
        if (element.classList.contains('reveal-ready') || element.classList.contains('timeline-item')) observer?.observe(element)
      })
    }

    function updateProgress() {
      const root = document.documentElement
      const distance = root.scrollHeight - window.innerHeight
      const progress = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0
      root.style.setProperty('--scroll-progress', String(progress))
      if (timeline) {
        const bounds = timeline.getBoundingClientRect()
        const progress = Math.min(1, Math.max(0, (window.innerHeight * .72 - bounds.top) / Math.max(1, bounds.height)))
        timeline.style.setProperty('--timeline-progress', String(progress))
      }
      frame = 0
    }

    function scheduleProgress() {
      if (!frame) frame = window.requestAnimationFrame(updateProgress)
    }

    setupReveals()
    updateProgress()
    preference.addEventListener('change', setupReveals)
    window.addEventListener('scroll', scheduleProgress, { passive: true })
    window.addEventListener('resize', scheduleProgress)
    document.addEventListener('toggle', scheduleProgress, true)
    return () => {
      observer?.disconnect()
      if (frame) window.cancelAnimationFrame(frame)
      preference.removeEventListener('change', setupReveals)
      window.removeEventListener('scroll', scheduleProgress)
      window.removeEventListener('resize', scheduleProgress)
      document.removeEventListener('toggle', scheduleProgress, true)
      elements.forEach(element => element.classList.remove('reveal-ready', 'reveal-visible', 'timeline-active'))
      timeline?.style.removeProperty('--timeline-progress')
      document.documentElement.style.removeProperty('--scroll-progress')
    }
  }, [])
}
