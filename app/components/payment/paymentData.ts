export type PaymentDetail = { label: string; value: string; copyValue?: string };
export type PaymentMethod = {
  name: string;
  description?: string;
  qr: string;
  qrAlt: string;
  details: PaymentDetail[];
  note?: string;
};

export type PaymentProgram = {
  slug: "aml" | "sen" | "ucap";
  eyebrow: string;
  title: string;
  lead: string;
  description: string;
  actualPrice?: string;
  priceNote?: string;
  price: string;
  priceSuffix: string;
  offerNote?: string;
  syllabusHref?: string;
  syllabusLabel?: string;
  methods: PaymentMethod[];
  supportName: string;
  supportNumber: string;
  whatsappHref: string;
  supportImage?: string;
  afterPaymentText: string;
  timeline?: { title: string; description: string }[];
};

const kumariDetails: PaymentDetail[] = [
  { label: "Account Number", value: "0960103097000001" },
  { label: "Account Name", value: "Sikumna Nepal Pvt Ltd" },
  { label: "Bank Name", value: "Kumari Bank Ltd" },
  { label: "Branch", value: "Jhamsikhel" },
];

export const paymentPrograms: Record<PaymentProgram["slug"], PaymentProgram> = {
  aml: {
    slug: "aml",
    eyebrow: "90 Day Mentorship Program",
    title: "AI Marketing Launchpad",
    lead: "Learn AI-powered digital marketing in 90 days.",
    description: "Build practical AI marketing skills, upgrade the way you work, and position yourself among the most valuable digital marketers in the market.",
    actualPrice: "Rs 45,199",
    priceNote: "Rs 39,999 + 13% VAT",
    price: "Rs 19,999",
    priceSuffix: "Inclusive of VAT",
    offerNote: "Special enrollment offer",
    syllabusHref: "https://payment.sikumna.com/ai-marketing-launchpad",
    syllabusLabel: "View complete syllabus",
    methods: [
      {
        name: "eSewa",
        description: "Send your payment directly to the Sikumna eSewa account.",
        qr: "/payment/esewa-qr-sikumna.jpg",
        qrAlt: "Sikumna eSewa payment QR code",
        details: [
          { label: "eSewa Name", value: "Sikumna Nepal Pvt Ltd" },
          { label: "eSewa Number", value: "9818268586" },
        ],
      },
      {
        name: "Kumari Bank",
        qr: "/payment/kumari-qr.jpg",
        qrAlt: "Sikumna Kumari Bank payment QR code",
        details: kumariDetails,
      },
    ],
    supportName: "Sikumna Support",
    supportNumber: "9821356187",
    whatsappHref: "https://wa.me/message/NXGHPVX5VBEVE1",
    supportImage: "/payment/rinjen-smile.png",
    afterPaymentText: "Share your name, email address, and payment screenshot with our support team. We will verify your payment and help you with the next step.",
  },
  sen: {
    slug: "sen",
    eyebrow: "60 Day Spoken English Program",
    title: "English Fluency Launchpad",
    lead: "Learn to speak English fluently and confidently in 60 days.",
    description: "Master powerful speaking techniques, build natural English communication skills, remove hesitation, and start expressing your thoughts clearly in real-life conversations.",
    actualPrice: "Rs 33,899",
    priceNote: "Rs 29,999 + 13% VAT",
    price: "Rs 9,999",
    priceSuffix: "Only",
    offerNote: "Special enrollment offer",
    methods: [
      {
        name: "Kumari Bank",
        description: "Scan the QR code or use the bank details below to complete your payment.",
        qr: "/payment/kumari-qr.jpg",
        qrAlt: "Sikumna Kumari Bank payment QR code",
        details: kumariDetails,
      },
    ],
    supportName: "Sikumna Support",
    supportNumber: "9821356187",
    whatsappHref: "https://wa.me/message/NXGHPVX5VBEVE1",
    supportImage: "/payment/rinjen-smile.png",
    afterPaymentText: "Share your name, email address, and payment screenshot with our support team. We will verify your payment and help you with the next step.",
  },
  ucap: {
    slug: "ucap",
    eyebrow: "6-Month Mentorship Program",
    title: "U.S. Client Accelerator",
    lead: "Build the system to close your first paying U.S. client within 90 days.",
    description: "Create your offer, choose the right niche, find U.S. prospects, send effective outreach, book appointments, and close deals with direct guidance. Continue with three more months of support to improve and grow.",
    price: "Rs 60,000",
    priceSuffix: "Only",
    methods: [
      {
        name: "Nepal Investment Mega Bank",
        description: "Scan the QR code or use the bank details below to complete your enrollment.",
        qr: "/payment/raju-payment-qr.jpg",
        qrAlt: "RAJU BPO Solutions payment QR code",
        details: [
          { label: "Account Number", value: "04001040255516" },
          { label: "Bank Name", value: "Nepal Investment Mega Bank" },
          { label: "Company Name", value: "RAJU B.P.O. SOLUTIONS PVT LTD" },
        ],
        note: "Please verify the company name before completing your transfer.",
      },
    ],
    supportName: "Raju BPO",
    supportNumber: "9700045089",
    whatsappHref: "https://wa.me/9779700045089?text=Hello%2C%20I%20have%20completed%20my%20UCAP%20payment.%20Here%20is%20my%20payment%20screenshot.",
    afterPaymentText: "Send your payment screenshot to Raju BPO. Once your payment is verified, you will receive an appointment link to schedule your call with Raju.",
    timeline: [
      { title: "Build your foundation", description: "Shape your offer, choose the right niche, and build a focused U.S. prospect list." },
      { title: "Close your first client", description: "Master outreach, book qualified appointments, and work toward closing your first U.S. client within 90 days." },
      { title: "Keep building momentum", description: "Use the next three months of guidance to refine your approach and acquire more clients." },
    ],
  },
};
