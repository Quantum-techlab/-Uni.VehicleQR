'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  UserPlus,
  QrCode,
  LayoutDashboard,
  ShieldCheck,
  Database,
  Wind,
  Code,
  ArrowRight,
  Sparkles,
  Zap,
  Lock,
  CheckCircle,
  Users,
  Clock,
  Car,
  Scan,
  ChevronRight,
  Github,
  Mail,
  Phone,
} from 'lucide-react';
import { Icons } from '@/components/icons';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';

const features = [
  {
    icon: <UserPlus className="h-6 w-6 text-white" />,
    title: 'Driver Registration',
    description:
      'Admins can securely register new drivers, upload necessary documents, and instantly generate a unique vehicle QR code.',
  },
  {
    icon: <QrCode className="h-6 w-6 text-white" />,
    title: 'QR Code Scanning',
    description:
      'Campus security can verify driver and vehicle details in real-time by scanning the QR code with any camera-enabled device.',
  },
  {
    icon: <LayoutDashboard className="h-6 w-6 text-white" />,
    title: 'Admin Dashboard',
    description:
      'A comprehensive dashboard to view all registered vehicles, track verification history, and manage the system efficiently.',
  },
];

const techStack = [
  { icon: <Database className="h-8 w-8" />, name: 'Firebase' },
  { icon: <ShieldCheck className="h-8 w-8" />, name: 'Firestore' },
  { icon: <Wind className="h-8 w-8" />, name: 'TailwindCSS' },
  { icon: <Code className="h-8 w-8" />, name: 'Next.js' },
];

const sectionVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const cardVariants = {
  initial: { y: 0, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' },
  hover: {
    y: -5,
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  },
};

const stats = [
  { label: 'Drivers Registered', value: 500, suffix: '+', icon: Users },
  { label: 'Scans Per Day', value: 1200, suffix: '+', icon: QrCode },
  { label: 'Avg Scan Time', value: 2, suffix: 's', icon: Clock },
  { label: 'Vehicles Tracked', value: 450, suffix: '+', icon: Car },
];

const processSteps = [
  { step: '01', title: 'Register', desc: 'Admin registers driver details' },
  { step: '02', title: 'Generate', desc: 'System creates unique QR code' },
  { step: '03', title: 'Scan', desc: 'Security scans at campus gate' },
  { step: '04', title: 'Verify', desc: 'Instant verification & logging' },
];

function useCounter(end: number, duration = 2000) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started) return;
    let start: number;
    let raf: number;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [end, duration, started]);

  return { count, start: () => setStarted(true) };
}

function GradientOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <motion.div
        className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-primary/30 to-purple-500/20 rounded-full blur-3xl"
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <motion.div
        className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-blue-500/20 to-cyan-500/20 rounded-full blur-3xl"
        animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 8, repeat: Infinity, delay: 2 }}
      />
    </div>
  );
}


export default function LandingPage() {
  const c1 = useCounter(500);
  const c2 = useCounter(1200);
  const c3 = useCounter(2, 1000);
  const c4 = useCounter(450);
  const counters = [c1, c2, c3, c4];

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground overflow-x-hidden">
      <motion.header 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="fixed top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative">
              <Icons.Logo className="h-8 w-8 text-primary transition-transform group-hover:scale-110" />
              <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
              VehiclePass
            </span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
            {['Features', 'How It Works', 'Stats'].map((item) => (
              <Link
                key={item}
                href={`#${item.toLowerCase().replace(/ /g, '-')}`}
                className="relative text-muted-foreground transition-colors hover:text-foreground group"
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild className="hidden sm:flex">
              <Link href="/login">Sign In</Link>
            </Button>
            <Button asChild className="group relative overflow-hidden">
              <Link href="/login">
                <span className="relative z-10">Get Started</span>
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1 relative z-10" />
              </Link>
            </Button>
          </div>
        </div>
      </motion.header>

      <main className="flex-1 pt-16">
        {/* Hero Section */}
        <section 
          id="home" 
          className="relative min-h-[90vh] flex items-center justify-center overflow-hidden"
        >
          <GradientOrbs />
          {/* Grid pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#8882_1px,transparent_1px),linear-gradient(to_bottom,#8882_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)]" />

          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8"
              >
                <Sparkles className="h-4 w-4" />
                Next-Gen Campus Security
                <ChevronRight className="h-4 w-4" />
              </motion.div>

              {/* Main heading */}
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-6"
              >
                <span className="bg-gradient-to-r from-foreground via-foreground to-foreground/70 bg-clip-text text-transparent">
                  Secure Your Campus
                </span>
                <br />
                <span className="bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent animate-gradient">
                  With Smart QR
                </span>
              </motion.h1>

              {/* Subtitle */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
              >
                Revolutionary vehicle verification system for University of Ilorin. 
                Register, scan, and track vehicles in real-time with enterprise-grade security.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-col sm:flex-row gap-4 justify-center"
              >
                <Button size="lg" asChild className="group text-lg h-14 px-8 bg-gradient-to-r from-primary to-purple-600 hover:opacity-90 transition-opacity shadow-lg shadow-primary/25">
                  <Link href="/login">
                    Start Scanning
                    <Zap className="ml-2 h-5 w-5 group-hover:animate-pulse" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="text-lg h-14 px-8 border-2 hover:bg-muted/50">
                  <Link href="#how-it-works">
                    See How It Works
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </motion.div>

              {/* Trust badges */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="mt-16 flex flex-wrap items-center justify-center gap-8 text-muted-foreground"
              >
                <div className="flex items-center gap-2">
                  <Lock className="h-5 w-5 text-green-500" />
                  <span className="text-sm">256-bit Encryption</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm">99.9% Uptime</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-green-500" />
                  <span className="text-sm">GDPR Compliant</span>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
          >
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-6 h-10 border-2 border-muted-foreground/30 rounded-full flex justify-center p-2"
            >
              <motion.div
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-1.5 h-1.5 bg-primary rounded-full"
              />
            </motion.div>
          </motion.div>
        </section>

        <motion.section 
          id="features" 
          className="w-full py-24 relative"
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          <div className="container mx-auto px-4">
            <div className="mx-auto mb-16 max-w-2xl text-center">
              <span className="text-primary font-semibold text-sm uppercase tracking-wider">Features</span>
              <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6">
                Everything You Need for{' '}
                <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                  Smart Security
                </span>
              </h2>
              <p className="text-lg text-muted-foreground">
                Powerful features designed to streamline vehicle verification and enhance campus safety.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="group h-full bg-gradient-to-b from-background to-muted/30 border-muted/50 hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 overflow-hidden">
                    <CardContent className="p-6 relative">
                      <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-primary/20 to-purple-500/10 opacity-0 group-hover:opacity-100 blur-3xl transition-opacity duration-500" />
                      <div className="inline-flex p-3 rounded-xl bg-gradient-to-br from-primary to-purple-600 mb-4">
                        {feature.icon}
                      </div>
                      <CardTitle className="text-xl mb-2 group-hover:text-primary transition-colors">{feature.title}</CardTitle>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-24 bg-muted/30 relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#8882_1px,transparent_1px),linear-gradient(to_bottom,#8882_1px,transparent_1px)] bg-[size:14px_24px] opacity-50" />
          
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <span className="text-primary font-semibold text-sm uppercase tracking-wider">Process</span>
              <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6">How It Works</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                Simple 4-step process from registration to verification.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-4 gap-8">
              {processSteps.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 }}
                  className="relative"
                >
                  {index < processSteps.length - 1 && (
                    <div className="hidden md:block absolute top-8 left-1/2 w-full h-0.5 bg-gradient-to-r from-primary/50 to-primary/0" />
                  )}
                  <div className="text-center relative">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary to-purple-600 text-white text-2xl font-bold mb-4 shadow-lg shadow-primary/25">
                      {step.step}
                    </div>
                    <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                    <p className="text-muted-foreground">{step.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section id="stats" className="py-24 relative">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              onViewportEnter={() => counters.forEach(c => c.start())}
              className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="text-center p-6 rounded-2xl bg-gradient-to-b from-muted/50 to-transparent border border-muted/50"
                >
                  <stat.icon className="h-8 w-8 mx-auto mb-4 text-primary" />
                  <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent mb-2">
                    {counters[index].count}{stat.suffix}
                  </div>
                  <div className="text-muted-foreground font-medium">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-purple-500/10 to-pink-500/10" />
          <GradientOrbs />
          
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="max-w-3xl mx-auto text-center"
            >
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Ready to Secure Your Campus?
              </h2>
              <p className="text-xl text-muted-foreground mb-10">
                Join University of Ilorin in revolutionizing campus security with smart QR verification.
              </p>
              <Button size="lg" asChild className="text-lg h-14 px-10 bg-gradient-to-r from-primary to-purple-600 hover:opacity-90 transition-opacity shadow-xl shadow-primary/25">
                <Link href="/login">
                  Get Started Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-muted/30">
        <div className="container mx-auto px-4 py-12">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <Link href="/" className="flex items-center gap-2 mb-4">
                <Icons.Logo className="h-8 w-8 text-primary" />
                <span className="text-xl font-bold">VehiclePass</span>
              </Link>
              <p className="text-muted-foreground mb-4 max-w-md">
                A modern vehicle verification system designed for the University of Ilorin campus, 
                enhancing security through innovative QR code technology.
              </p>
              <div className="flex gap-4">
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  <Github className="h-5 w-5" />
                </a>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  <Mail className="h-5 w-5" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><Link href="#features" className="hover:text-primary transition-colors">Features</Link></li>
                <li><Link href="#how-it-works" className="hover:text-primary transition-colors">How It Works</Link></li>
                <li><Link href="/login" className="hover:text-primary transition-colors">Admin Login</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  admin@unilorin.edu.ng
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  +234 XXX XXX XXXX
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border/40 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} University of Ilorin. All rights reserved.
            </p>
            <p className="text-sm text-muted-foreground">
              Developed by <span className="text-primary font-medium">Abdulrasaq Abdulrasaq Alatare</span> — Dept. of Information Technology
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
