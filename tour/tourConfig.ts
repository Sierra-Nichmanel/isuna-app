
import type { TourDefinition } from "guideway";

export const TOUR_ORDER = [
  "home",
  "budgets",
  "add",
  "insights",
  "profile",
] as const;

export type TourSection = (typeof TOUR_ORDER)[number];

export const TOUR_ROUTES: Record<TourSection, string> = {
  home: "/(tabs)",
  budgets: "/(tabs)/budgets",
  add: "/(tabs)/add",
  insights: "/(tabs)/insights",
  profile: "/(tabs)/profile",
};

export const APP_TOURS: TourDefinition[] = [
  {
    id: "home",
    steps: [
      {
        id: "home-overview",
        title: "Your financial overview",
        body: "See your monthly balance, income and expenses at a glance.",
        placement: "bottom",
      },
      {
        id: "home-quick-actions",
        title: "Quick actions",
        body: "Use these shortcuts to record transactions and explore your finances.",
        placement: "bottom",
      },
      {
        id: "home-budget-progress",
        title: "Budget progress",
        body: "Keep track of how much you've spent and how much remains.",
        placement: "bottom",
      },
      {
        id: "home-spending-breakdown",
        title: "Spending breakdown",
        body: "Understand which categories account for your spending.",
        placement: "top",
      },
      {
        id: "home-recent-activity",
        title: "Recent activity",
        body: "Review your latest recorded transactions here.",
        placement: "top",
      },
    ],
  },
  {
    id: "budgets",
    steps: [
      {
        id: "budgets-month-selector",
        title: "Choose a month",
        body: "Switch months to review your budget and spending history.",
        placement: "bottom",
      },
      {
        id: "budgets-overview",
        title: "Monthly budget",
        body: "See your overall budget and how it is allocated.",
        placement: "bottom",
      },
      {
        id: "budgets-performance",
        title: "Track your progress",
        body: "Monitor your spending against your monthly budget.",
        placement: "bottom",
      },
      {
        id: "budgets-categories",
        title: "Budget categories",
        body: "Review the categories that make up your budget.",
        placement: "top",
      },
      {
        id: "budgets-allocation",
        title: "Your allocation",
        body: "Understand how your budget is distributed.",
        placement: "top",
      },
    ],
  },
  {
    id: "add",
    steps: [
      {
        id: "add-type",
        title: "Income or expense?",
        body: "Choose whether you're recording money received or money spent.",
        placement: "bottom",
      },
      {
        id: "add-amount",
        title: "Enter an amount",
        body: "Enter the value of the transaction you want to record.",
        placement: "bottom",
      },
      {
        id: "add-category",
        title: "Choose a category",
        body: "Categories help organise your income and expenses.",
        placement: "bottom",
      },
      {
        id: "add-date",
        title: "Set the date",
        body: "You can record a transaction using today's date or a previous date.",
        placement: "bottom",
      },
      {
        id: "add-note",
        title: "Add a note",
        body: "Optionally add a description to help you recognise the transaction later.",
        placement: "top",
      },
      {
        id: "add-save",
        title: "Save your transaction",
        body: "Save your entry to update your financial records.",
        placement: "top",
      },
    ],
  },
  {
    id: "insights",
    steps: [
      {
        id: "insights-period",
        title: "Choose a period",
        body: "Switch between monthly and weekly insights.",
        placement: "bottom",
      },
      {
        id: "insights-overview",
        title: "Your spending overview",
        body: "Compare your expenses, income and net balance.",
        placement: "bottom",
      },
      {
        id: "insights-trend",
        title: "Spending trends",
        body: "See how your spending changes over time.",
        placement: "bottom",
      },
      {
        id: "insights-cashflow",
        title: "Cash-flow progress",
        body: "Review your positive cash-flow streak.",
        placement: "bottom",
      },
      {
        id: "insights-recommendations",
        title: "Spending observations",
        body: "Explore recommendations based on your financial activity.",
        placement: "bottom",
      },
      {
        id: "insights-categories",
        title: "Category analysis",
        body: "See where your money is going across categories.",
        placement: "top",
      },
      {
        id: "insights-activity",
        title: "Recent activity",
        body: "Review the transactions behind your insights.",
        placement: "top",
      },
    ],
  },
  {
    id: "profile",
    steps: [
      {
        id: "profile-account",
        title: "Your account",
        body: "Your account information and profile details are available here.",
        placement: "bottom",
      },
      {
        id: "profile-preferences",
        title: "Personal preferences",
        body: "Set your currency, appearance and notification preferences.",
        placement: "bottom",
      },
      {
        id: "profile-budgeting",
        title: "Budgeting preferences",
        body: "Manage your household and budget preferences.",
        placement: "bottom",
      },
      {
        id: "profile-intelligence",
        title: "AI insights",
        body: "Choose whether to receive personalised spending analysis.",
        placement: "bottom",
      },
      {
        id: "profile-support",
        title: "Support and privacy",
        body: "Find the support and privacy options available in the app.",
        placement: "top",
      },
      {
        id: "profile-logout",
        title: "Your session",
        body: "You can safely log out here. Your locally saved budgeting data remains on your device.",
        placement: "top",
      },
    ],
  },
];
