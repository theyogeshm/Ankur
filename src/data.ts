import { Child, ObservationEvent, EarlyAlert, ActivityGuide } from "./types";

export const INITIAL_CHILDREN: Child[] = [
  {
    id: "riya",
    name: "Riya",
    age: 4,
    status: "On Track",
    lastCheckedLabel: "Last checked: 1 day ago",
    idLabel: "#AW-402",
    avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuD0c-_hMKIruR5c8nJMO2KeZLPruZzqhDkjToKo10-5bNbWFH10fxuyyWWRiayVIZAhNvpw3SbuImv-_rDg4yDvypIjFmcyQox8arLvLTqd5dvPa4xd55BwOdhF4ey4y1E3X6ykv9J8vsw90C-H2jb3eDZn3GrDjKeFtXdt9lEUPxa9_jXEWbaQVfDQCvZF6XSJZf3Lv0Oe-Rfl3yzrjQx2FKRbAjiuT2uCKEOR2f1S6-SURyGtDk29UAw4SAvjPXzRZYT7-142QuI",
    description: "Riya is a lively and curious child. She communicates well using short sentences, plays beautifully with building blocks, and enjoys interacting with friends.",
    milestones: {
      language: {
        score: 42,
        description: "Needs support forming full 4-word sentences",
        status: "Needs Attention"
      },
      physical: {
        score: 88,
        description: "Excellent fine motor control with toys layout",
        status: "On Track"
      },
      cognitive: {
        score: 75,
        description: "Strong problem solving skills during tower activity",
        status: "On Track"
      },
      social: {
        score: 92,
        description: "Very social and shares materials with peers",
        status: "On Track"
      }
    }
  },
  {
    id: "aarav",
    name: "Aarav Kumar",
    age: 4,
    status: "On Track",
    lastCheckedLabel: "Last checked: 2 days ago",
    idLabel: "#AW-405",
    avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuAK3Ho0huDNgyAVvUiwpVAyWL5psntp8RNfSREPD9jfQkaUDhMylOOn90GmCM-s8fW0YoYW2FMXWnq7VaMX2Iyg5yoceMbvTORvqJ6rsb8c2imKd1dcVoTVTqAi26bzcY7u1v_FigfoQYGhMQCWOqflP4sUHr6Fm-hfkCtMPzUOtlCML5kt4Meb3WyE2xxj1CiS50s-pPyDVNvhVIWCQuXkAau8nxKhGwntmd5FdxIYMv13qpeOsOtXlmHSFlfStIoyAbR1_mYy0sU",
    description: "Aarav is very creative and energetic. He has excellent cognitive ability and likes drawing or building large sandbox cities.",
    milestones: {
      language: {
        score: 85,
        description: "Speaks complex words smoothly",
        status: "On Track"
      },
      physical: {
        score: 90,
        description: "High coordination climbing and jumping",
        status: "On Track"
      },
      cognitive: {
        score: 88,
        description: "Recognizes spatial geometric shapes quickly",
        status: "On Track"
      },
      social: {
        score: 80,
        description: "Participates in outdoor games eagerly",
        status: "On Track"
      }
    }
  },
  {
    id: "priya",
    name: "Priya Singh",
    age: 3,
    status: "Monitor",
    lastCheckedLabel: "Measurement due today",
    idLabel: "#AW-409",
    avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuCplGPCYRZW3pnoO2wn6LN8_6LqrPa5XAHOs4hD9ZZLWQjIIJBEn35WqDYYF6F_u76aFsIeYxfiIxcsjw-n1xU4oPz3ytOVh-D1pxqDjo0C5yKH4CXaY8cVdpAA6vzUkO4ccbV5pmoHvvl1SS9eo-ZXeD7ZF4xMSLC8jN7YPWR8dgdQpTMRVcmtRgnGuEIaDcvrWaXpGsK7c7vlOhwjZ4MWM5_h5nEBXLQKuj0z1lQdRVqvtUmVO_ipB6vxC8OttSzhgwgpcPeADAw",
    description: "Priya is shy but extremely attentive. She loves hearing audiobooks and sitting quietly during drawing hours.",
    milestones: {
      language: {
        score: 65,
        description: "Normal vocabulary but speaks in low volume",
        status: "Monitor"
      },
      physical: {
        score: 72,
        description: "Fine motor control requires small support",
        status: "Monitor"
      },
      cognitive: {
        score: 80,
        description: "Excellent matching colors and sorting blocks",
        status: "On Track"
      },
      social: {
        score: 60,
        description: "Takes time warming up to play circles",
        status: "Monitor"
      }
    }
  },
  {
    id: "rahul",
    name: "Rahul Sharma",
    age: 5,
    status: "Needs Attention",
    lastCheckedLabel: "Weight below average",
    idLabel: "#AW-411",
    avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuAspeeBOYTF60BYilnFJNObBiZZqlmHEvvcDctC6K_NZKn_iZxLKv8rrkR-e7VNabXwS8NtXKh1ETtj-3zd5HJOmDKVytrd86duB8BzufICxEgVv5hEaHjfHoZ87cdIPuGEHXlXuLsrAGZqs0smIsozqI_x5FZFXZEfbx91LCzfS7bPPk9Jwe2HW9nF28Yyw99VvPPfY1gBnPaMR2kczleUpBMc6xWpWLGENAOKv6gyxBNnY-1qaGVmx3TXW2zqh6QSsk8v0vtB2Qs",
    description: "Rahul is playful and tall, but his physical weight metrics are monitored in order to provide extra protein nutrition.",
    milestones: {
      language: {
        score: 78,
        description: "Expresses thoughts and tells daily stories",
        status: "On Track"
      },
      physical: {
        score: 55,
        description: "Underweight height check indicator flagged",
        status: "Needs Attention"
      },
      cognitive: {
        score: 74,
        description: "Understands simple logical steps carefully",
        status: "On Track"
      },
      social: {
        score: 82,
        description: "Very helper-nature with younger classmates",
        status: "On Track"
      }
    }
  }
];

export const INITIAL_OBSERVATIONS: Record<string, ObservationEvent[]> = {
  riya: [
    {
      id: "riya-obs-1",
      date: "Oct 12, 2023",
      type: "Growth Monitoring",
      title: "Growth Monitoring",
      description: "Weight: 14.5kg, Height: 98cm. Normal BMI range.",
      icon: "TrendingUp"
    },
    {
      id: "riya-obs-2",
      date: "Oct 05, 2023",
      type: "Drawing Skills",
      title: "Drawing Skills",
      description: "Successfully drew a circle and attempted a square during play time.",
      icon: "Edit3"
    },
    {
      id: "riya-obs-3",
      date: "Sep 28, 2023",
      type: "Immunization Update",
      title: "Immunization Update",
      description: "DPT Booster administered. No adverse reactions noted.",
      icon: "Award"
    }
  ],
  aarav: [
    {
      id: "aarav-obs-1",
      date: "Oct 15, 2023",
      type: "Drawing Skills",
      title: "Abstract Shapes Sketch",
      description: "Drew a full house sketch with animals and family with vivid coloring precision.",
      icon: "Edit3"
    },
    {
      id: "aarav-obs-2",
      date: "Sep 22, 2023",
      type: "Growth Monitoring",
      title: "Development Weight",
      description: "Weight: 16.2kg. Fully on track for his group age tracker.",
      icon: "TrendingUp"
    }
  ],
  priya: [
    {
      id: "priya-obs-1",
      date: "Oct 22, 2023",
      type: "Growth Monitoring",
      title: "Slight Underweight Observation",
      description: "Weight: 11.8kg. Slightly low percentile, recommending high nutrition khichdi.",
      icon: "TrendingUp"
    }
  ],
  rahul: [
    {
      id: "rahul-obs-1",
      date: "Oct 10, 2023",
      type: "Growth Monitoring",
      title: "Physical Metrics Review",
      description: "Weight: 13.9kg. Marked as needs attention relative to height metrics of 110cm.",
      icon: "TrendingUp"
    }
  ]
};

export const ALERTS: Record<string, EarlyAlert> = {
  riya: {
    childId: "riya",
    title: "🗣️ Language development gap detected for Riya",
    risk: "Medium",
    description: "Based on the last 3 weeks of observations, Language milestones are lagging. Riya faces mild speed issues forming combined sentences.",
    trendValue: "-12%",
    whyFlagged: [
      "Riya is not yet combining two words into simple phrases (expected at 24 months).",
      "Vocabulary count observed (approx. 20 words) is below the typical range for her age group."
    ],
    suggestedSupport: "Language milestone requires home reading sessions combined with physical object matching cards. Recommend playing 'Naam Bolo Game'."
  }
};

export const ACTIVITIES: Record<string, ActivityGuide> = {
  riya: {
    childId: "riya",
    title: "Cheerful \"Help Riya with Language 🗣️\"",
    subtitle: "Language development is key to a child's early growth.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuC_Cjxf9gapUikg3klMoO8AoFtK9i1EqdMQim4jBCufngr1yf0PY_t2EB5bLwKrbHV2NUr4wjJ6jd2xQT_NutcgP3gyvsx-u9UwkbPmXFAIa4NcLPnLd5YYcA1z4n7Sn7nYEpDHx2zA77wCGxRw7A8iVmiuSmLW4xzqcHoMlEfq0Ul0qDsuBOo-rlJgNhTZR0WxAcSQrknNgPNr6wTUM7CD6xFPnVpADs4HmjRSXlgumpCZYEgL9-oSGE4fC0ajsDA8SH7bYRj4K34",
    duration: "5–10 min",
    difficulty: "Easy",
    steps: [
      {
        unit: "Step 1",
        title: "Pick Objects",
        description: "Gather 3-5 familiar items like a ball, spoon, or book.",
        icon: "category"
      },
      {
        unit: "Step 2",
        title: "Show & Say",
        description: "Point to an object, say its name clearly, and ask Riya to repeat.",
        icon: "mic"
      },
      {
        unit: "Step 3",
        title: "Applaud!",
        description: "Clap and cheer when she names it correctly to build confidence.",
        icon: "sparkles"
      }
    ]
  }
};
