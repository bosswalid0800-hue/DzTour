import { motion } from "framer-motion";
import { Shield, FileText } from "lucide-react";

const SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    content: `By accessing and using DzTour ("the Platform"), you accept and agree to be bound by the terms and conditions set forth below. If you do not agree to these terms, you may not use the Platform. DzTour reserves the right to modify these terms at any time, and such modifications shall be effective immediately upon posting.`,
  },
  {
    title: "2. Use of the Platform",
    content: `DzTour is an Algerian tourism platform connecting travelers with hotels, restaurants, attractions, guides, and tourism services across Algeria. You agree to use the Platform only for lawful purposes and in a way that does not infringe the rights of others or restrict or inhibit anyone else's use of the Platform. Prohibited uses include transmitting unlawful, defamatory, offensive, or otherwise objectionable content, engaging in commercial solicitation without authorization, impersonating any person or entity, or attempting to gain unauthorized access to any part of the Platform.`,
  },
  {
    title: "3. User Accounts",
    content: `To access certain features you must register for an account. You agree to provide accurate, current, and complete information. You are responsible for maintaining the confidentiality of your password and all activities that occur under your account. DzTour reserves the right to suspend or terminate accounts that violate these terms or engage in fraudulent activity.`,
  },
  {
    title: "4. Partner Listings",
    content: `Businesses registered as partners on DzTour must provide accurate and truthful information about their services. DzTour reserves the right to approve, reject, suspend or remove any listing at its sole discretion. Partners are responsible for the accuracy of their listing content, pricing, availability, and descriptions. False or misleading listings will result in immediate account termination.`,
  },
  {
    title: "5. Bookings and Payments",
    content: `Bookings made through DzTour are subject to the terms of the relevant partner business. DzTour acts as an intermediary platform and is not directly responsible for fulfillment of bookings. Payments made through the Platform via BaridiMob, CCP, or other payment methods are subject to the payment provider's terms. All subscription payments for partner plans are non-refundable after activation unless otherwise stated.`,
  },
  {
    title: "6. Intellectual Property",
    content: `All content on DzTour, including but not limited to text, graphics, logos, images, and software, is the property of DzTour or its content suppliers and is protected by Algerian and international intellectual property laws. You may not reproduce, distribute, or create derivative works without our explicit written permission. User-submitted content (reviews, photos) remains the property of the user but grants DzTour a non-exclusive license to use, display, and distribute such content.`,
  },
  {
    title: "7. Reviews and User Content",
    content: `Users may submit reviews, ratings, and other content about tourism businesses. By submitting content, you represent that you have visited or used the service you are reviewing. DzTour reserves the right to remove any content that is fake, offensive, defamatory, or violates these terms. DzTour does not endorse any user-submitted content and is not responsible for its accuracy.`,
  },
  {
    title: "8. Disclaimers and Limitation of Liability",
    content: `DzTour provides the Platform on an "as is" basis without warranties of any kind. We do not guarantee the accuracy, completeness, or reliability of any listing information. DzTour shall not be liable for any direct, indirect, incidental, special, or consequential damages arising from your use of the Platform. Tourism activities carry inherent risks; users are responsible for their own safety and travel decisions.`,
  },
  {
    title: "9. Governing Law",
    content: `These terms shall be governed by and construed in accordance with the laws of the People's Democratic Republic of Algeria. Any disputes shall be resolved in the competent courts of Algiers, Algeria.`,
  },
  {
    title: "10. Contact",
    content: `For any questions regarding these Terms of Service, please contact us at: dztour.algeria@gmail.com or via WhatsApp at +213 557 303 447.`,
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 pt-16">

      {/* Hero */}
      <section className="py-20 bg-gradient-to-br from-gray-950 to-gray-900">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 bg-blue-500/15 border border-blue-500/30 text-blue-400 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest mb-6">
              <FileText className="w-3.5 h-3.5" /> Legal
            </div>
            <h1 className="text-5xl font-black text-white mb-4">Terms of <span className="text-amber-400">Service</span></h1>
            <p className="text-gray-400">Last updated: May 2026 — Please read these terms carefully before using DzTour.</p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-6 py-16">

        {/* Key Points */}
        <div className="grid sm:grid-cols-3 gap-4 mb-12">
          {[
            { icon: Shield, title: "Fair & Transparent", desc: "Clear rules protecting both users and partners", color: "text-green-500" },
            { icon: FileText, title: "Algerian Law", desc: "Governed by Republic of Algeria regulations", color: "text-blue-500" },
            { icon: Shield, title: "Your Rights", desc: "User data and privacy fully protected", color: "text-purple-500" },
          ].map((item) => (
            <div key={item.title} className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-4 border border-gray-100 dark:border-gray-800 text-center">
              <item.icon className={`w-6 h-6 ${item.color} mx-auto mb-2`} />
              <p className="font-bold text-gray-900 dark:text-white text-sm mb-1">{item.title}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Sections */}
        <div className="space-y-8">
          {SECTIONS.map((section, i) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
            >
              <h2 className="text-lg font-black text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center text-xs font-black shrink-0">
                  {i + 1}
                </span>
                {section.title.replace(/^\d+\.\s/, "")}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm">
                {section.content}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 p-6 rounded-2xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800">
          <p className="text-sm text-amber-800 dark:text-amber-300 font-bold mb-1">Questions about our Terms?</p>
          <p className="text-xs text-amber-700 dark:text-amber-400">
            Contact us at{" "}
            <a href="mailto:dztour.algeria@gmail.com" className="underline hover:no-underline">dztour.algeria@gmail.com</a>
            {" "}or via WhatsApp at{" "}
            <a href="https://wa.me/213557303447" target="_blank" rel="noopener noreferrer" className="underline hover:no-underline">+213 557 303 447</a>
          </p>
        </div>
      </div>

    </div>
  );
}
