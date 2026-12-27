import { profileData } from '../../data/profile';
import { homeData } from '../../data/home';
import { capabilitiesData } from '../../data/capabilities';
import { contactData } from '../../data/contact';

export const GIDEON_GREETING =
  "Hey! I'm Gideon. Welcome! Want to explore Sheri's work together?";

export const GIDEON_INTRO =
  "I'm your portfolio guide — rule-based in v1, with an AI + RAG brain planned for v2. Pick a topic below to explore!";

export const GIDEON_TOPICS = [
  {
    id: 'about',
    label: 'About Sheri',
    route: '/about',
    actionLabel: 'Open About Page',
    reply: () =>
      `Vaijayanth Sheri is an Energy Systems Engineer working at Stadtwerke München (SWM) in Germany, supporting utility infrastructure data foundations and asset simulation. He is currently pursuing an MSc in Hydrogen Technology at TH Rosenheim after completing his Master's in Renewable Energy Systems.`,
  },
  {
    id: 'projects',
    label: 'Explore projects',
    route: '/projects',
    actionLabel: 'Browse All Projects',
    reply: () => {
      const highlights = homeData.selectedWork
        .slice(0, 3)
        .map((p) => `• ${p.name}: ${p.oneLiner}`)
        .join('\n');
      return `Here are a few standout builds in the portfolio:\n${highlights}\n\nWant to jump straight to the Projects page?`;
    },
  },
  {
    id: 'experience',
    label: 'Work experience',
    route: '/about',
    actionLabel: 'View Experience',
    reply: () => {
      const roles = profileData.experience.roles
        .map((r) => `• ${r.title} — ${r.role} (${r.date})`)
        .join('\n');
      return `Here's Sheri's track record:\n${roles}`;
    },
  },
  {
    id: 'skills',
    label: 'Technical skills',
    route: '/capabilities',
    actionLabel: 'Explore Capabilities',
    reply: () => {
      const domains = capabilitiesData
        .slice(0, 4)
        .map((c) => `• ${c.title} (${c.tags.slice(0, 3).join(', ')})`)
        .join('\n');
      return `Core engineering & software capabilities:\n${domains}`;
    },
  },
  {
    id: 'contact',
    label: 'Get in touch',
    route: '/contact',
    actionLabel: 'Go to Contact',
    reply: () =>
      `Sheri is open to full-time opportunities and collaborations in energy system modelling, utility analytics, and digital energy tools. You can reach him at ${contactData.contactInfo.email} or via the Contact page.`,
  },
];

export class InteractionManager {
  constructor({ onNavigate } = {}) {
    this.onNavigate = onNavigate;
    this.isOpen = false;
    this.messages = [
      {
        id: 'welcome',
        sender: 'gideon',
        text: GIDEON_GREETING,
      },
    ];
    this.activeTopicId = null;
    this.listeners = new Set();
  }

  getSnapshot() {
    return {
      isOpen: this.isOpen,
      messages: this.messages,
      activeTopicId: this.activeTopicId,
      topics: GIDEON_TOPICS,
    };
  }

  open() {
    if (this.isOpen) return;
    this.isOpen = true;
    this._emit();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this._emit();
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  selectTopic(topicId) {
    const topic = GIDEON_TOPICS.find((t) => t.id === topicId);
    if (!topic) return;

    this.activeTopicId = topic.id;
    const timestamp = Date.now();

    this.messages = [
      ...this.messages,
      {
        id: `user-${timestamp}`,
        sender: 'visitor',
        text: topic.label,
      },
      {
        id: `gideon-${timestamp + 1}`,
        sender: 'gideon',
        text: topic.reply(),
        action: topic.route
          ? { label: topic.actionLabel, route: topic.route }
          : null,
      },
    ];

    this._emit();
  }

  navigateTo(route) {
    if (route && this.onNavigate) {
      this.onNavigate(route);
    }
  }

  resetConversation() {
    this.activeTopicId = null;
    this.messages = [
      {
        id: 'welcome',
        sender: 'gideon',
        text: GIDEON_GREETING,
      },
    ];
    this._emit();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  _emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }
}
