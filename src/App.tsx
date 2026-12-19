/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { PostModal, ProjectModal, ResumeModal, ServiceModal } from './components/Modals';
import { Navbar } from './components/Navbar';
import { PostsSection } from './components/PostsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ServicesSection } from './components/ServicesSection';
import { SkillsSection } from './components/SkillsSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { AdminAuthView } from './components/admin/AdminAuthView';
import type { AdminSession } from './components/admin/AdminAuthView';
import { AdminPanel } from './components/admin/AdminPanel';
import { DEFAULT_SITE_CONTENT } from './types/cms';
import type { PostItem, ProjectItem, ServiceItem, SiteContent } from './types/cms';
import { subscribeToSiteContent } from './lib/firestoreSync';
import type { FirebaseSyncStatus } from './lib/firestoreSync';

const TRACKED_SECTIONS = ['home', 'about', 'services', 'skills', 'projects', 'posts', 'testimonials', 'contact'];

function isAdminPath(): boolean {
  return window.location.pathname.startsWith('/admin');
}

export default function App() {
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(isAdminPath);
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);
  const [activeSection, setActiveSection] = useState('about');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedPost, setSelectedPost] = useState<PostItem | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [preselectedProjectType, setPreselectedProjectType] = useState<string>('');

  const [firebaseStatus, setFirebaseStatus] = useState<FirebaseSyncStatus>({
    state: 'connecting',
    message: 'Connecting to Firebase Firestore...',
    lastSyncedAt: null,
  });

  useEffect(() => {
    let mounted = true;
    let receivedRemote = false;

    fetch('/api/site-content')
      .then((res) => (res.ok ? res.json() : DEFAULT_SITE_CONTENT))
      .then((data: SiteContent) => {
        if (mounted && !receivedRemote && data && data.brand && data.hero) {
          setSiteContent(data);
        }
      })
      .catch(() => {});

    const unsubscribe = subscribeToSiteContent(
      (remoteContent, hasRemoteDocs) => {
        if (!mounted) return;
        if (hasRemoteDocs) {
          receivedRemote = true;
          setSiteContent(remoteContent);
        }
      },
      (status) => {
        if (mounted) {
          setFirebaseStatus(status);
        }
      },
    );

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    document.title = `${siteContent.brand.name} | ${siteContent.hero.firstName} ${siteContent.hero.lastName}, Full-Stack Developer`;
  }, [siteContent.brand.name, siteContent.hero.firstName, siteContent.hero.lastName]);

  useEffect(() => {
    const onPopState = () => {
      setIsAdminRoute(isAdminPath());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (isAdminRoute) return;
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 140;
      for (let i = TRACKED_SECTIONS.length - 1; i >= 0; i -= 1) {
        const sectionId = TRACKED_SECTIONS[i];
        const el = document.getElementById(sectionId);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(sectionId);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isAdminRoute]);

  const navigateTo = (path: '/' | '/admin') => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setIsAdminRoute(path === '/admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleRequestService = (serviceTitle: string) => {
    setPreselectedProjectType(serviceTitle);
    scrollToSection('contact');
  };

  if (isAdminRoute) {
    if (!adminSession) {
      return (
        <AdminAuthView
          onSuccess={(session) => setAdminSession(session)}
          onBackToSite={() => navigateTo('/')}
        />
      );
    }

    return (
      <AdminPanel
        session={adminSession}
        siteContent={siteContent}
        firebaseStatus={firebaseStatus}
        onFirebaseStatusChange={setFirebaseStatus}
        onContentSaved={(updated) => setSiteContent(updated)}
        onSessionUpdate={(updatedSession) => setAdminSession(updatedSession)}
        onSignOut={() => setAdminSession(null)}
        onViewSite={() => navigateTo('/')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0D12] text-[#F8FAFC]">
      <Navbar
        brand={siteContent.brand}
        activeSection={activeSection}
        onTalkClick={() => scrollToSection('contact')}
      />

      <main>
        <HeroSection
          hero={siteContent.hero}
          onHireClick={() => scrollToSection('contact')}
          onWorkClick={() => scrollToSection('projects')}
        />

        <AboutSection
          about={siteContent.about}
          onOpenResume={() => setResumeOpen(true)}
        />

        <ServicesSection
          kicker={siteContent.servicesSection.kicker}
          heading={siteContent.servicesSection.heading}
          services={siteContent.servicesSection.items}
          onSelectService={setSelectedService}
        />

        <SkillsSection
          kicker={siteContent.skillsSection.kicker}
          heading={siteContent.skillsSection.heading}
          bars={siteContent.skillsSection.bars}
          techStack={siteContent.skillsSection.techStack}
        />

        <ProjectsSection
          kicker={siteContent.projectsSection.kicker}
          heading={siteContent.projectsSection.heading}
          projects={siteContent.projectsSection.items}
          onSelectProject={setSelectedProject}
        />

        <PostsSection
          kicker={siteContent.postsSection.kicker}
          heading={siteContent.postsSection.heading}
          posts={siteContent.postsSection.items}
          onSelectPost={setSelectedPost}
        />

        <TestimonialsSection
          kicker={siteContent.testimonialsSection.kicker}
          heading={siteContent.testimonialsSection.heading}
          testimonials={siteContent.testimonialsSection.items}
        />

        <ContactSection
          contact={siteContent.contact}
          preselectedProjectType={preselectedProjectType}
        />
      </main>

      <Footer
        brand={siteContent.brand}
        hero={siteContent.hero}
        services={siteContent.servicesSection.items}
        onOpenAdmin={() => navigateTo('/admin')}
      />

      <ServiceModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onRequestService={handleRequestService}
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <PostModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
      />

      <ResumeModal
        open={resumeOpen}
        about={siteContent.about}
        phone={siteContent.contact.phone}
        onClose={() => setResumeOpen(false)}
      />
    </div>
  );
}
