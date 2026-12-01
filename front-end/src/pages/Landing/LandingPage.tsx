import React  from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowRight,
    BookOpen,
    Send,
    MapPin,
    Plane,
    Users,
    Type,
    CheckCircle,
    Menu,
    X,
    Layout,
    MessageSquare,
    Pen,
    Zap,
    Layers,
    UserCog,
    Bot,
    MousePointer2,
    Code2,
    Globe,
    Sparkles,
    FileText,
    ShieldCheck,
    LockKeyhole,
    Fingerprint,
    Terminal,
    ChevronDown,
    Infinity as InfinityIcon,
    Check,
    Activity,
} from 'lucide-react';
import { FaPen, FaSyncAlt, FaUsers } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import "./style.css";
import  {LogoCloud} from '@/components/ui/logo-cloud-4';
import  { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';


interface Testimonial {
    text: string;
    image: string;
    name: string;
    role: string;
}

const testimonialsData: Testimonial[] = [
    {
        text: "Aeternus giúp mình đạt điểm A+ tất cả các môn chuyên ngành. Khả năng tóm tắt bài giảng bằng AI cực kỳ thông minh, tiết kiệm 50% thời gian ôn thi.",
        image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150",
        name: "Linh Đan",
        role: "Sinh viên ĐH Ngoại Thương",
    },
    {
        text: "Mùa đồ án tốt nghiệp sẽ là cơn ác mộng nếu không có Aeternus. Mọi tài liệu tham khảo đều được kết nối chặt chẽ, không bao giờ lo mất dấu dữ liệu.",
        image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150&h=150",
        name: "Quốc Anh",
        role: "Sinh viên CNTT - Bách Khoa",
    },
    {
        text: "Làm việc nhóm chưa bao giờ mượt như vậy. Bọn mình có thể cùng soạn thảo báo cáo thực tập thời gian thực mà không bị gián đoạn hay sai lệch nội dung.",
        image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150&h=150",
        name: "Minh Thư",
        role: "Trưởng nhóm CLB Nghiên cứu khoa học",
    },
    {
        text: "Giao diện ngọc trai mềm mại giúp mình tập trung cao độ khi viết tiểu luận. AI gợi ý trích dẫn cực chuẩn xác.",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150",
        name: "Omar Raza",
        role: "Sinh viên Luật",
    },
    {
        text: "Bảo mật tuyệt đối cho các nghiên cứu riêng tư của mình. Aeternus là kho tàng tri thức cá nhân hoàn hảo nhất.",
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150&h=150",
        name: "Zainab Hussain",
        role: "Nghiên cứu sinh",
    },
    {
        text: "Mọi bài giảng, link tham khảo, video đều nằm gọn trong một không gian. Aeternus thay đổi hoàn toàn thói quen học tập của mình.",
        image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150&h=150",
        name: "Aliza Khan",
        role: "Sinh viên Y khoa",
    },
];
const pricingPlans = [
    {
        name: "Solo Explorer",
        price: "0đ",
        period: "/mãi mãi",
        description: "Hoàn hảo cho sinh viên bắt đầu hành trình quản trị tri thức cá nhân.",
        features: ["100 ghi chú mỗi tháng", "AI hỗ trợ tóm tắt cơ bản", "Đồng bộ 2 thiết bị", "Cộng tác nhóm (tối đa 3 người)"],
        buttonText: "Bắt đầu miễn phí",
        popular: false
    },
    {
        name: "Elite Scholar",
        price: "99k",
        period: "/tháng",
        description: "Dành cho những 'chiến thần' đồ án và nghiên cứu chuyên sâu.",
        features: ["Ghi chú & Blocks không giới hạn", "AI Neural Assistant (GPT-4o)", "Đồng bộ đa nền tảng tức thì", "Cộng tác không giới hạn", "Ưu tiên hỗ trợ 24/7"],
        buttonText: "Nâng cấp sự nghiệp",
        popular: true
    },
    {
        name: "Research Lab",
        price: "249k",
        period: "/nhóm",
        description: "Giải pháp tối ưu cho các CLB, nhóm đồ án và lab nghiên cứu.",
        features: ["Toàn bộ tính năng Elite", "Shared Team Workspace", "Quản lý quyền nâng cao", "Hệ thống Audit Log", "Tên miền tùy chỉnh cho Lab"],
        buttonText: "Đăng ký cho nhóm",
        popular: false
    }
];

const firstColumn = testimonialsData.slice(0, 2);
const secondColumn = testimonialsData.slice(2, 4);
const thirdColumn = testimonialsData.slice(4, 6);
const TestimonialsColumn = ({ className, testimonials, duration }: any) => {
    return (
        <div className={className}>
            <motion.ul
                animate={{ translateY: "-50%" }}
                transition={{
                    duration: duration || 10,
                    repeat: Infinity,
                    ease: "linear",
                    repeatType: "loop",
                }}
                className="flex flex-col gap-6 pb-6 bg-transparent list-none m-0 p-0"
            >
                {[...new Array(2)].map((_, index) => (
                    <React.Fragment key={index}>
                        {testimonials.map(({ text, image, name, role }: Testimonial, i: number) => (
                            <motion.li
                                key={`${index}-${i}`}
                                whileHover={{ scale: 1.02, y: -5 }}
                                className="p-8 rounded-[3rem] border border-white/60 shadow-sm bg-white/80 backdrop-blur-sm cursor-default select-none group"
                            >
                                <blockquote className="m-0 p-0 space-y-6">
                                    <p className="text-slate-600 leading-relaxed font-regular italic text-m">"{text}"</p>
                                    <footer className="flex items-center gap-4">
                                        <img src={image} alt={name} className="h-12 w-12 rounded-full object-cover ring-2 ring-purple-100" />
                                        <div className="flex flex-col">
                                            <cite className="font-extrabold not-italic tracking-tight text-slate-900">{name}</cite>
                                            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">{role}</span>
                                        </div>
                                    </footer>
                                </blockquote>
                            </motion.li>
                        ))}
                    </React.Fragment>
                ))}
            </motion.ul>
        </div>
    );
};

const TestimonialsSection = () => {
    return (
        <div className="container px-40 mx-auto">
            <div className="flex flex-col items-center justify-center max-w-3xl mx-auto mb-20 text-center">
                <div className="inline-block px-6 py-2 rounded-full bg-white border border-purple-100 text-[11px] font-bold uppercase tracking-[0.5em] text-purple-400 shadow-sm mb-8">
                    FEEDBACK
                </div>
                <h2 className="text-5xl md:text-5xl font-bold text-slate-800 tracking-tighter leading-none italic mb-8">
                    Người dùng <span className="text-pink-500">nói gì?</span>
                </h2>
            </div>
            <div className="flex justify-center gap-8 [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_85%,transparent)] max-h-[800px] overflow-hidden">
                <TestimonialsColumn testimonials={firstColumn} duration={25} />
                <TestimonialsColumn testimonials={secondColumn} className="hidden md:block" duration={35} />
                <TestimonialsColumn testimonials={thirdColumn} className="hidden lg:block" duration={30} />
            </div>
        </div>
    );
};


export const Header = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { name: 'Security', href: '#security' },
        { name: 'Document', href: '#document' },
        { name: 'Integration', href: '#integration' },
        { name: 'Features', href: '#features' },
        { name: 'Pricing', href: '#pricing' },
        { name: 'Review', href: '#review' },
    ];

    return (
        <header className="fixed top-0 left-0 right-0 z-[100] pt-6 px-4 pointer-events-none font-sans">
            <nav className={cn(
                "max-w-5xl mx-auto pointer-events-auto bg-white/80 backdrop-blur-xl border border-white/40 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] transition-all duration-300 ease-in-out",
                isScrolled ? 'py-2 px-6' : 'py-3 px-8'
            )}>
                <div className="flex justify-between items-center h-14">
                    <div className="flex items-center gap-2.5 flex-shrink-0 group cursor-pointer">
                        <div className="bg-zinc-950 p-2 rounded-xl transition-transform group-hover:rotate-12">
                            <BookOpen className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-2xl font-bold text-gray-900">Aeternus</span>
                    </div>

                    <div className="hidden md:flex items-center space-x-1">
                        {navLinks.map((link) => (
                            <a
                                key={link.name}
                                href={link.href}
                                className="px-4 py-2 text-[14px] font-medium text-gray-600 hover:text-gray-950 hover:bg-gray-50/50 rounded-full transition-all flex items-center gap-1"
                            >
                                {link.name}
                                {['Security', 'Document', 'Integration'].includes(link.name) && (
                                    <ChevronDown className="h-3.5 w-3.5 opacity-40" />
                                )}
                            </a>
                        ))}
                    </div>

                    <div className="hidden md:flex items-center space-x-2">
                        <Link to="/login" className="block">
                            <Button variant="ghost" className="font-semibold text-gray-600">
                                Log in
                            </Button>
                        </Link>
                        <Link to="/signup">
                            <Button variant="default" className="rounded-full px-6  transition-transform group-hover:rotate-12">
                                Sign up
                            </Button>
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden">
                        <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </Button>
                    </div>
                </div>

                {/* Mobile Menu Content */}
                {isMenuOpen && (
                    <div className="md:hidden mt-4 py-4 bg-white/95 rounded-2xl border border-gray-100 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="space-y-1 px-4 pb-4">
                            {navLinks.map((link) => (
                                <a
                                    key={link.name}
                                    href={link.href}
                                    className="flex items-center justify-between w-full px-4 py-3 text-base font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    {link.name}
                                    <ChevronDown className="h-4 w-4 -rotate-90 opacity-30" />
                                </a>
                            ))}
                        </div>
                        <div className="border-t border-gray-100 pt-4 px-6 flex flex-col gap-3">
                            <Button variant="outline" className="w-full rounded-xl">Log in</Button>
                            <Button className="w-full rounded-xl">Sign up</Button>
                        </div>
                    </div>
                )}
            </nav>
        </header>
    );
};

const PlaceholderImage: React.FC<{ alt: string; className?: string }> = ({ alt, className = "w-full h-48 bg-gray-200 rounded-md flex items-center justify-center text-gray-500" }) => (
    <div className={className}>{alt}</div>
);
const LandingPage: React.FC = () => {
    const [isMenuOpen, setIsMenuOpen] = React.useState(false);

    const fadeInUp = {
        initial: { opacity: 0, y: 40, filter: 'blur(10px)' },
        whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
        viewport: { once: true, margin: "-100px" },
        transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1] }
    }
    const imageReveal = {
        initial: { scale: 0.95, opacity: 0, y: 20 },
        whileInView: { scale: 1, opacity: 1, y: 0 },
        transition: { duration: 1.5, ease: [0.16, 1, 0.3, 1] }
    };

    // const staggerContainer = {
    //     initial: {},
    //     whileInView: { transition: { staggerChildren: 0.15 } },
    //     viewport: { once: true }
    // }
    const logos = [
        {
            src: "https://c.animaapp.com/VxEAZ424/img/github-logo-2-streamline-logos-block---free.svg",
            alt: "Github Logo",
        },
        {
            src: "https://c.animaapp.com/VxEAZ424/img/icons8-redis-1.svg",
            alt: "Redis",
        },
        {
            src: "https://c.animaapp.com/VxEAZ424/img/icons8-google-calendar-1.svg",
            alt: "Google Calendar",
        },
        {
            src: "https://www.freelogovectors.net/wp-content/uploads/2024/02/chatgpt-logo-icon-freelogovectors.net_.png",
            alt: "ChatGPT",
        },
        {
            src: "https://c.animaapp.com/VxEAZ424/img/icons8-grafana-1.svg",
            alt: "Grafana",
        },
        {
            src: "https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg",
            alt: "Google",
        },
        {
            src: "https://upload.wikimedia.org/wikipedia/commons/e/e9/Notion-logo.svg",
            alt: "Notion",
        },
    ];


    const securityFeatures = [
        {
            icon: <ShieldCheck className="w-8 h-8 text-blue-400" strokeWidth={1.5} />,
            title: "Data Encryption",
            description: "No third party, including the service provider, can access or view the content while it is being stored or transmitted.",
            theme: "blue",
            positionClass: "z-0 md:-rotate-12 md:translate-y-4 md:translate-x-4",
            shadowClass: "shadow-[0_20px_50px_rgba(180,210,255,0.4)]",
            borderClass: "border-blue-100"

        },
        {
            icon: <LockKeyhole className="w-8 h-8 text-purple-400" strokeWidth={1.5} />,
            title: "Multi-Layer Security",
            description: "We use layered firewalls and secure servers to add multiple levels of protection and keep your data safe.",
            theme: "purple",
            positionClass: "z-10 md:scale-110",
            shadowClass: "shadow-[0_25px_60px_rgba(220,200,255,0.5)]",
            borderClass: "border-purple-100"

        },
        {
            icon: <Fingerprint className="w-8 h-8 text-pink-400" strokeWidth={1.5} />,
            title: "User Control",
            description: "You control who can access your content, giving you full authority over sharing and privacy.",
            theme: "pink",
            positionClass: "z-0 md:rotate-12 md:translate-y-4 md:-translate-x-4",
            shadowClass: "shadow-[0_20px_50px_rgba(255,200,210,0.4)]",
            borderClass: "border-pink-100"
        }
    ];
    const documentFeatures = [
        {
            title: 'Block-based Editor',
            description: 'Focus on your ideas — format and move blocks with one click.',
            icon: <FaPen className="text-purple-400 text-xl" />,
            badge: "Intuitive"

        },
        {
            title: 'AI Intelligence',
            description: 'Auto-summarize, expand, or translate your notes in seconds.',
            icon: <FaSyncAlt className="text-purple-400 text-xl" />,
            badge: "Smart"

        },
        {
            title: 'Live Sync',
            description: 'Real-time collaborative editing for your entire team.',
            icon: <FaUsers className="text-purple-400 text-xl" />,
            badge: "Real-time"

        },
    ];

    const Panel = ({
                       icon,
                       title,
                       description,
                       children,
                       borderColor,
                       bgColor,
                       textColor,
                       style,
                   }: {
        icon: React.ReactNode;
        title: string;
        description: string;
        children: React.ReactNode;
        borderColor: string;
        bgColor: string;
        textColor: string;
        style?: React.CSSProperties;
    }) => (
        <div
            className={`rounded-lg shadow-md p-6 border ${borderColor} ${bgColor} ${textColor} `}
            style={style}
        >
            <div className="flex items-center mb-4">
                <div className="mr-3 flex-shrink-0">{icon}</div>
                <h3 className="font-semibold text-lg">{title}</h3>
            </div>
            <p className="mb-6 max-w-prose">{description}</p>
            {children}
        </div>
    );

    // const ContentPlaceholder = ({ children }: { children: React.ReactNode }) => (
    //     <div className="bg-white rounded-md p-4 shadow-inner border border-gray-200 min-h-[240px]">
    //         {children}
    //     </div>
    // );

    // const mainFeatures = [
    //     { title: "Templates", description: "Start quickly with pre-built templates.", imageAlt: "" },
    //     { title: "AI Assistance", description: "Enhance your writing with AI suggestions.", imageAlt: "" },
    //     { title: "Task Management", description: "Integrate tasks directly within your notes.", imageAlt: "" },
    //     // Add more features corresponding to the image
    // ];


    const stats = [
        { number: "12k+", label: "Users", icon: <Users size={24}/>, color: "blue", trend: "+12% Growth" },
        { number: "8M+", label: "Knowledge Nodes", icon: <FileText size={24}/>, color: "purple", trend: "+25% Velocity" },
        { number: "99.9%", label: "Uptime Reliability", icon: <Activity size={24}/>, color: "green", trend: "High Availability" },
    ]

    const testimonials = [
        {
            name: "Sarah Johnson",
            role: "Product Manager",
            content: "SmartNotes has revolutionized how I organize my thoughts and project ideas. The AI categorization is incredible!",
            avatar: "SJ"
        },
        {
            name: "Mike Chen",
            role: "Software Engineer",
            content: "The search functionality is so fast and accurate. I can find any code snippet or meeting note in seconds.",
            avatar: "MC"
        },
        {
            name: "Emily Davis",
            role: "Designer",
            content: "Beautiful interface and intuitive design. It feels like the notes app I've always wanted.",
            avatar: "ED"
        }
    ];

    const pricingPlans = [
        {
            name: "Free",
            price: "$0",
            period: "/forerver",
            features: ["Basic search", "Web access", "Community support"],
            buttonText: "Get Started"
        },
        {
            name: "Pro",
            price: "$9",
            period: "/month",
            features: ["AI categorization", "Advanced search", "Mobile apps", "Priority support"],
            popular: true,
            buttonText: "Start free trial"
        },
        {
            name: "Team",
            price: "$29",
            period: "/month",
            features: ["Everything in Pro", "Admin dashboard", "SSO integration", "24/7 support"],
            buttonText: "Get free trial"
        }
    ];



    return (

        <div className="min-h-screen bg-white">
            <Header/>
            <section className="landing-hero relative pt-72 pb-40 overflow-hidden text-center px-6">
                <div className="absolute top-[-30%] left-1/2 -translate-x-1/2 w-[1400px] h-[800px] bg-gradient-to-b from-pink-50/30 via-purple-50/10 to-transparent rounded-full blur-[180px] -z-10" />
                <div className="absolute inset-0">
                    <div className="absolute top-0 left-1/4 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
                    <div className="absolute top-0 right-1/4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
                    <div className="absolute -bottom-8 left-1/3 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
                </div>
                <motion.div variants={fadeInUp} initial="initial" animate="whileInView" className="inline-flex items-center gap-3 mb-12 px-6 py-2 rounded-full bg-white border border-purple-100 text-[11px] font-semibold text-purple-400 shadow-sm">
                    <div className="w-2 h-2 rounded-full bg-pink-400 animate-pulse" /> Welcome to Aeternus!
                </motion.div>

                <motion.h1 initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} className="text-5xl md:text-7xl lg:text-9xl font-bold tracking-tight mb-10 text-slate-900 leading-[1.1]">
                    Academic <span className="text-pink-500 italic font-medium">unleashed.</span><br />
                    <span className="bg-gradient-to-r from-pink-400 via-purple-500 to-blue-500 bg-clip-text text-transparent">Pristine notes.</span>
                </motion.h1>

                <p className="text-xl md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto inter">
                    Your mind, organized. Your projects, simplified. All your notes, tasks, and plans are here.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link to="/signup">
                        <Button size="lg" className="text-lg px-8 py-6 rounded-full inter">
                            Start Free Trial
                            <ArrowRight className="ml-2 h-5 w-5" />
                        </Button>
                    </Link>
                </div>
                <p className="text-sm text-gray-500 mt-4">No credit card required • 14-day free trial</p>

                {/*<motion.div variants={imageReveal} initial="initial" whileInView="whileInView" className="relative max-w-6xl mx-auto">*/}
                {/*    <div className="p-6 rounded-[5rem] bg-white shadow-[0_120px_200px_-50px_rgba(0,0,0,0.08)] border border-white/80 backdrop-blur-xl">*/}
                {/*        <div className="bg-slate-50/50 rounded-[4rem] overflow-hidden aspect-[16/10] border border-white shadow-inner relative group/screen">*/}
                {/*            <div className="h-16 bg-white/40 border-b border-white flex items-center px-12 gap-6">*/}
                {/*                <div className="flex gap-3">*/}
                {/*                    <div className="w-3.5 h-3.5 rounded-full bg-pink-100" /><div className="w-3.5 h-3.5 rounded-full bg-purple-100" /><div className="w-3.5 h-3.5 rounded-full bg-blue-100" />*/}
                {/*                </div>*/}
                {/*                <div className="mx-auto flex items-center gap-4 px-10 py-2.5 rounded-full bg-white border border-slate-50 shadow-sm text-slate-300 font-bold text-[10px]">*/}
                {/*                    <GraduationCap size={16} /> Thesis_Innovation_2025.aet*/}
                {/*                </div>*/}
                {/*            </div>*/}
                {/*            <div className="p-24 text-left flex gap-24">*/}
                {/*                <div className="flex-1 space-y-14">*/}
                {/*                    <div className="h-16 bg-white w-3/4 rounded-[2.5rem] shadow-md border border-slate-100" />*/}
                {/*                    <div className="space-y-6 opacity-20">*/}
                {/*                        <div className="h-3 bg-slate-300 w-full rounded-full" /><div className="h-3 bg-slate-300 w-[85%] rounded-full" />*/}
                {/*                    </div>*/}
                {/*                    <div className="grid grid-cols-2 gap-10 pt-10">*/}
                {/*                        <div className="h-44 bg-white rounded-[3.5rem] border border-white shadow-sm flex items-center justify-center"><MousePointer size={48} strokeWidth={1} className="text-slate-200" /></div>*/}
                {/*                        <div className="h-44 bg-white rounded-[3.5rem] border border-white shadow-sm flex items-center justify-center"><Sparkles size={48} strokeWidth={1} className="text-slate-200 animate-pulse" /></div>*/}
                {/*                    </div>*/}
                {/*                </div>*/}
                {/*            </div>*/}
                {/*        </div>*/}
                {/*    </div>*/}
                {/*</motion.div>*/}
            </section>
            {/*<section className="relative pt-60 pb-20 overflow-hidden">*/}
            {/*    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center gabarito">*/}
            {/*        <h1 className="text-6xl md:text-7xl font-bold text-gray-900 mb-6 tracking-tight">*/}
            {/*            Your Ideas,*/}
            {/*            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"> Organized</span>*/}
            {/*        </h1>*/}
            {/*        <p className="text-xl md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto inter">*/}
            {/*            Your mind, organized. Your projects, simplified. All your notes, tasks, and plans are here.*/}
            {/*        </p>*/}
            {/*        <div className="flex flex-col sm:flex-row gap-4 justify-center">*/}
            {/*            <Link to="/signup">*/}
            {/*            <Button size="lg" className="text-lg px-8 py-6 rounded-full inter">*/}
            {/*                Start Free Trial*/}
            {/*                <ArrowRight className="ml-2 h-5 w-5" />*/}
            {/*            </Button>*/}
            {/*            </Link>*/}
            {/*        </div>*/}
            {/*        <p className="text-sm text-gray-500 mt-4">No credit card required • 14-day free trial</p>*/}
            {/*    </div>*/}
            {/*</section>*/}

            {/* Security Section */}
            <section className="py-20 bg-white" id="security">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-15">
                        <h2 className="text-5xl font-bold text-gray-900 mb-5 font-gabarito">Security</h2>
                        <p className="text-xl text-gray-500 font-inter italic">
                            “Your data is private, encrypted, and protected — always.”
                        </p>
                    </div>
                    <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-4 pt-10">
                        {securityFeatures.map((item, index) => (
                            <div
                                key={index}
                                className={cn(
                                    "relative transform transition-all duration-500 hover:z-50 hover:scale-105 cursor-default",
                                    item.positionClass
                                )}
                            >
                                <div className={cn(
                                    "w-72 md:w-80 bg-white p-10 rounded-[2.5rem] border-2 transition-shadow",
                                    item.borderClass,
                                    item.shadowClass
                                )}>
                                    <div className={cn(
                                        "mb-8 p-4 rounded-2xl w-fit",
                                        `bg-${item.theme}-50`
                                    )}>
                                        {item.icon}
                                    </div>

                                    <h3 className="text-xl font-bold font-inter text-gray-800 mb-4 tracking-tight">
                                        {item.title}
                                    </h3>

                                    <p className="text-gray-500 leading-relaxed text-[16px]">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Document Section */}
            <section className="py-32" id="document">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="relative overflow-hidden bg-white border border-violet-300 rounded-[4rem] p-10 md:p-20 shadow-2xl group/doc">
                        <div className="absolute inset-0 bg-gradient-to-br from-violet-50/50 via-white to-blue-50/30 opacity-100 -z-0" />

                        <div className="absolute top-12 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur shadow-2xl border border-slate-100 p-2 rounded-2xl flex gap-3 z-20 hidden md:flex animate-float">
                            <div className="p-2 bg-slate-100 rounded-lg text-slate-400"><Layout size={18}/></div>
                            <div className="p-2 bg-violet-600 rounded-lg text-white"><Pen size={18}/></div>
                            <div className="p-2 bg-slate-100 rounded-lg text-slate-400"><MessageSquare size={18}/></div>
                            <div className="w-px h-8 bg-slate-200 mx-1" />
                            <div className="p-2 bg-slate-100 rounded-lg text-slate-400"><Globe size={18}/></div>
                        </div>
                        <div className="absolute top-20 left-20 w-40 h-px bg-slate-200 -rotate-12 opacity-50" />
                        <div className="absolute top-24 left-24 w-32 h-px bg-slate-200 -rotate-12 opacity-50" />
                        <div className=" absolute bottom-[50%] right-[-5%] opacity-[0.05] rotate-[25deg] -z-0 pointer-events-none">
                            <FileText className="text-violet-500" size={350} />
                        </div>
                        <div className=" absolute bottom-[50%] left-[-5%] opacity-[0.05] rotate-[85deg] -z-0 pointer-events-none">
                            <FileText className="text-violet-500" size={350} />
                        </div>
                        <div className="relative z-10 text-center">
                            <h2 className="text-5xl font-bold text-gray-900 mb-6 text-center tracking-tighter font-gabarito">
                                Smart Documents
                            </h2>
                            <p className="text-lg text-gray-500 italic max-w-xl mx-auto text-center mb-20 leading-relaxed">
                                Beyond text. Create living documents that understand your intent and connect your entire team.
                            </p>

                            <div className="grid md:grid-cols-3 gap-8 mb-16">
                                {documentFeatures.map((feature, idx) => (
                                    <div key={idx} className="relative p-[1.5px] group/card overflow-hidden rounded-[2.5rem]">
                                        <div className="absolute inset-[-1000%] animate-[spin_10s_linear_infinite] opacity-100 bg-[conic-gradient(from_90deg_at_50%_50%,transparent_0%,transparent_40%,#8B5CF6_50%,transparent_60%,transparent_100%)]" />
                                        <div className="relative h-full bg-white group-hover/card:bg-violet-50/90 p-10 rounded-[calc(2.5rem-1.5px)] transition-all duration-500 shadow-sm hover:shadow-xl">
                                           <div className="absolute top-6 right-6 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-100 text-[10px] font-bold text-violet-600 uppercase tracking-wider opacity-0 group-hover/card:opacity-100 transition-opacity">
                                                <Sparkles size={10}/> {feature.badge}
                                            </div>

                                            <div className="w-14 h-14 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-8 transition-transform group-hover/card:scale-110 group-hover/card:rotate-6">
                                                {feature.icon}
                                            </div>

                                            <h3 className="text-xl font-bold text-gray-900 mb-4 tracking-tight flex items-center gap-2">
                                                {feature.title}
                                                {idx === 2 && <div className="w-2 h-4 bg-violet-500 animate-pulse rounded-sm"/>}
                                            </h3>
                                            <p className="text-gray-500 text-m leading-relaxed">{feature.description}</p>
                                            <div className="mt-6 flex flex-col gap-1.5 opacity-20">
                                                <div className="h-1 bg-slate-400 w-full rounded-full" />
                                                <div className="h-1 bg-slate-400 w-5/6 rounded-full" />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-col md:flex-row items-center justify-between gap-3 pt-8 border-t border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-2xl bg-white shadow-sm border border-slate-100">
                                        <Type className="text-violet-500" size={24}/>
                                    </div>
                                    <p className="text-gray-600 italic text-m font-regular">“Turn every thought into a smart document.”</p>
                                </div>
                                <Button className="h-10 px-10 rounded-full bg-violet-600 hover:bg-violet-700 shadow-2xl shadow-violet-200">
                                    Start Writing <ArrowRight className="ml-2 h-5 w-5" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>


            {/* Integration Section */}
            <section className="py-24 overflow-hidden relative bg-white" id="integration">
                <div className="w-full place-content-center px-4 relative z-20">
                    <div aria-hidden="true" className={cn(
                        "pointer-events-none absolute inset-0 w-full h-full",
                        "bg-white",
                        "blur-[40px] -z-10"
                    )} />

                    <div className="text-center bg-white max-w-4xl mx-auto mb-8 px-4">
                        <h2 className="text-5xl font-bold mb-5 text-center text-gray-900 dark:text-white">
                            Integration
                        </h2>
                        <p className="text-muted-foreground text-base">
                            Sync tasks, attach files, and update notes automatically without switching tabs.
                        </p>
                    </div>
                    <div className="max-w-5xl mx-auto px-4 flex justify-center relative z-10">
                        <LogoCloud logos={logos} />
                    </div>
                </div>
            </section>

            {/* Feature Section */}
            <section className="py-32 bg-white relative overflow-hidden" id="features">
                <div className="absolute top-[10%] -left-1/4 w-[600px] h-[600px] bg-blue-50/40 rounded-full blur-[140px] pointer-events-none" />
                <div className="absolute bottom-[10%] -right-1/4 w-[600px] h-[600px] bg-violet-50/40 rounded-full blur-[140px] pointer-events-none" />

                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <div className="text-center mb-40">
                        <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-riz-200 border border-violet-800 text-[10px] font-black uppercase tracking-[0.2em] text-violet-800">
                            <Layers size={14}/> TÍNH NĂNG TỐI ƯU
                        </div>
                        <h2 className="text-5xl md:text-7xl font-black text-slate-900 mb-8 tracking-tighter leading-tight">
                            Mọi thứ bạn cần để<br />luôn ngăn nắp
                        </h2>
                        <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed font-medium italic">
                            “Biến những suy nghĩ lộn xộn thành một hệ thống thông tin có cấu trúc hoàn hảo.”
                        </p>
                    </div>

                    <div className="space-y-48">
                        {/* 1. Note Management */}
                        <div className="flex flex-col lg:flex-row items-center gap-24">
                            <div className="flex-1 space-y-8">
                                <div className="p-4 bg-purple-50 text-purple-600 rounded-[2rem] w-fit shadow-xl shadow-purple-200/20 border border-purple-100"><Pen size={32}/></div>
                                <h3 className="text-5xl font-black text-slate-900 tracking-tight leading-[1.1]">Quản lý ghi chú<br /><span className="text-purple-400 opacity-50">thông minh</span></h3>
                                <p className="text-xl text-slate-500 leading-relaxed font-medium">
                                    Không chỉ là văn bản. Aeternus cho phép bạn tạo, sắp xếp và liên kết các ghi chú theo cách bộ não bạn hoạt động.
                                </p>
                                <div className="space-y-5">
                                    {[
                                        { t: 'Kéo thả linh hoạt', d: 'Sắp xếp lại các khối nội dung dễ dàng.' },
                                        { t: 'Hệ thống Tag mạnh mẽ', d: 'Phân loại đa chiều giúp tìm kiếm tức thì.' }
                                    ].map(item => (
                                        <div key={item.t} className="flex gap-4 p-5 rounded-3xl bg-slate-50/50 border border-slate-100 hover:bg-white hover:shadow-xl transition-all duration-300">
                                            <div className="w-6 h-6 rounded-full bg-purple-500 text-white flex items-center justify-center shrink-0 mt-1"><CheckCircle size={14}/></div>
                                            <div>
                                                <p className="font-bold text-slate-900">{item.t}</p>
                                                <p className="text-sm text-slate-500 font-medium">{item.d}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="flex-1 w-full relative group">
                                {/* Glow effect background */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-purple-400/5 blur-[80px] group-hover:bg-purple-400/10 transition-colors" />
                                <div className="relative bg-white p-3 rounded-[3.5rem] shadow-[0_50px_100px_-20px_rgba(139,92,246,0.15)] border border-purple-100 transform transition-all duration-700 group-hover:rotate-1 group-hover:scale-[1.02]">
                                    <div className="bg-slate-50 rounded-[3rem] overflow-hidden aspect-[4/3] border border-slate-100 flex flex-col">
                                        <div className="h-12 bg-white/50 border-b border-slate-100 flex items-center px-8 gap-4">
                                            <div className="flex gap-2"><div className="w-3 h-3 rounded-full bg-slate-200" /><div className="w-3 h-3 rounded-full bg-slate-200" /><div className="w-3 h-3 rounded-full bg-slate-200" /></div>
                                            <div className="h-5 w-48 bg-slate-200/40 rounded-full mx-auto" />
                                        </div>
                                        <div className="flex-1 p-12 flex flex-col gap-6 relative">
                                            <div className="h-10 bg-slate-200/50 w-2/3 rounded-2xl" />
                                            <div className="space-y-4">
                                                <div className="h-3 bg-slate-200/30 w-full rounded-full" />
                                                <div className="h-3 bg-slate-200/30 w-full rounded-full" />
                                                <div className="h-3 bg-slate-200/30 w-3/4 rounded-full" />
                                            </div>
                                            <div className="mt-8 p-6 bg-white rounded-3xl shadow-sm border border-slate-100 flex items-center gap-5">
                                                <div className="w-16 h-16 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-400"><Layers size={32}/></div>
                                                <div className="space-y-2 flex-1"><div className="h-3 bg-purple-50 w-1/2 rounded-full" /><div className="h-2 bg-slate-50 w-3/4 rounded-full" /></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 2. User Experience */}
                        <div className="flex flex-col lg:flex-row-reverse items-center gap-24">
                            <div className="flex-1 space-y-8 text-left">
                                <div className="p-4 bg-blue-50 text-blue-600 rounded-[2rem] w-fit shadow-xl shadow-blue-200/20 border border-blue-100"><UserCog size={32}/></div>
                                <h3 className="text-5xl font-black text-slate-900 tracking-tight leading-[1.1]">Trải nghiệm người dùng<br /><span className="text-blue-400 opacity-50">tinh giản</span></h3>
                                <p className="text-xl text-slate-500 leading-relaxed font-medium">
                                    Giao diện trực quan không gây xao nhãng, giúp bạn tập trung tối đa vào việc sáng tạo giá trị.
                                </p>
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="p-6 bg-slate-900 rounded-[2.5rem] shadow-2xl text-white space-y-2">
                                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center"><X size={20}/></div>
                                        <p className="font-bold">Chế độ tối</p>
                                        <p className="text-xs text-slate-400 font-medium leading-relaxed">Bảo vệ mắt và tăng tập trung.</p>
                                    </div>
                                    <div className="p-6 bg-white rounded-[2.5rem] shadow-xl border border-slate-100 space-y-2 group/card-ui hover:border-blue-200 transition-colors">
                                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover/card-ui:scale-110 transition-transform"><Code2 size={20}/></div>
                                        <p className="font-bold text-slate-900">Phím tắt</p>
                                        <p className="text-xs text-slate-500 font-medium leading-relaxed">Làm chủ ứng dụng nhanh chóng.</p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex-1 w-full relative group">
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-blue-400/5 blur-[80px] group-hover:bg-blue-400/10 transition-colors" />
                                <div className="relative bg-white p-3 rounded-[3.5rem] shadow-[0_50px_100px_-20px_rgba(59,130,246,0.15)] border border-blue-100 transform transition-all duration-700 group-hover:rotate-[-1deg] group-hover:scale-[1.02]">
                                    <div className="bg-slate-50 rounded-[3rem] overflow-hidden aspect-[4/3] border border-slate-100 flex flex-col">
                                        <div className="h-12 bg-white/50 border-b border-slate-100 flex items-center px-8 gap-4">
                                            <div className="flex gap-2"><div className="w-3 h-3 rounded-full bg-slate-200" /><div className="w-3 h-3 rounded-full bg-slate-200" /><div className="w-3 h-3 rounded-full bg-slate-200" /></div>
                                            <div className="h-5 w-48 bg-slate-200/40 rounded-full mx-auto" />
                                            <div className="w-8 h-8 rounded-full bg-blue-100 border-2 border-white shadow-sm" />
                                        </div>
                                        <div className="flex-1 p-12 bg-white relative overflow-hidden">
                                            <div className="absolute top-10 right-10 flex flex-col gap-3">
                                                <div className="w-32 h-3 bg-slate-100 rounded-full" />
                                                <div className="w-24 h-3 bg-slate-100 rounded-full" />
                                            </div>
                                            <div className="w-20 h-20 bg-blue-500 rounded-full shadow-2xl shadow-blue-500/40 flex items-center justify-center text-white animate-float"><MousePointer2 size={32}/></div>
                                            <div className="mt-12 space-y-6">
                                                <div className="w-full h-24 bg-slate-50 rounded-3xl border border-dashed border-slate-200 flex items-center justify-center text-slate-300 font-bold tracking-widest text-[10px] uppercase">Giao diện tùy biến</div>
                                                <div className="grid grid-cols-3 gap-4">
                                                    <div className="h-16 bg-slate-50 rounded-2xl" /><div className="h-16 bg-slate-50 rounded-2xl" /><div className="h-16 bg-slate-900 rounded-2xl" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 3. AI Integration */}
                        <div className="flex flex-col lg:flex-row items-center gap-24">
                            <div className="flex-1 space-y-8">
                                <div className="p-4 bg-pink-50 text-pink-600 rounded-[2rem] w-fit shadow-xl shadow-pink-200/20 border border-pink-100"><Bot size={32}/></div>
                                <h3 className="text-5xl font-black text-slate-900 tracking-tight leading-[1.1]">Tích hợp AI<br /><span className="text-pink-400 opacity-50">ghi chú</span></h3>
                                <p className="text-xl text-slate-500 leading-relaxed font-medium">
                                    Biến Aeternus thành trợ lý cá nhân của bạn. AI không chỉ viết thay bạn, nó hiểu và tối ưu hóa nội dung của bạn.
                                </p>
                                <Button className="mt-4 bg-pink-500 hover:bg-pink-600 shadow-pink-200 px-10 py-7 rounded-[2rem] font-black text-lg group">
                                    Thử ngay AI Assist <Zap size={20} className="ml-2 fill-current group-hover:scale-125 transition-transform"/>
                                </Button>
                            </div>
                            <div className="flex-1 w-full relative group">
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-pink-400/5 blur-[80px] group-hover:bg-pink-400/10 transition-colors" />
                                <div className="relative bg-white p-3 rounded-[3.5rem] shadow-[0_50px_100px_-20px_rgba(236,72,153,0.15)] border border-pink-100 transform transition-all duration-700 group-hover:rotate-1 group-hover:scale-[1.02]">
                                    <div className="bg-slate-50 rounded-[3rem] overflow-hidden aspect-[4/3] border border-slate-100 flex flex-col relative">
                                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(236,72,153,0.05),transparent)] pointer-events-none" />
                                        <div className="h-12 bg-white/50 border-b border-slate-100 flex items-center px-8 gap-4">
                                            <div className="flex gap-2"><div className="w-3 h-3 rounded-full bg-slate-200" /><div className="w-3 h-3 rounded-full bg-slate-200" /><div className="w-3 h-3 rounded-full bg-slate-200" /></div>
                                            <div className="h-5 w-48 bg-slate-200/40 rounded-full mx-auto" />
                                        </div>
                                        <div className="flex-1 p-12 flex flex-col gap-10">
                                            <div className="flex items-start gap-5">
                                                <div className="w-14 h-14 rounded-2xl bg-pink-100 flex-shrink-0 flex items-center justify-center text-pink-500 shadow-lg shadow-pink-200/30 animate-pulse"><Sparkles size={28}/></div>
                                                <div className="space-y-3 flex-1 pt-2">
                                                    <div className="h-4 w-full bg-pink-50 rounded-full" />
                                                    <div className="h-4 w-3/4 bg-pink-50 rounded-full opacity-60" />
                                                </div>
                                            </div>
                                            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-pink-50 flex flex-col gap-4">
                                                <div className="flex items-center justify-between"><p className="text-[10px] font-black uppercase tracking-widest text-pink-400">AI đang xử lý...</p><div className="flex gap-1"><div className="w-1.5 h-1.5 rounded-full bg-pink-300 animate-bounce" /><div className="w-1.5 h-1.5 rounded-full bg-pink-300 animate-bounce [animation-delay:0.2s]" /><div className="w-1.5 h-1.5 rounded-full bg-pink-300 animate-bounce [animation-delay:0.4s]" /></div></div>
                                                <div className="space-y-2">
                                                    <div className="h-2 bg-slate-50 w-full rounded-full" />
                                                    <div className="h-2 bg-slate-50 w-[90%] rounded-full" />
                                                    <div className="h-2 bg-slate-50 w-[80%] rounded-full" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 4. Plan Together  */}
                        <div className="flex flex-col lg:flex-row-reverse items-center gap-24">
                            <div className="flex-1 space-y-8">
                                <div className="p-4 bg-cyan-50 text-cyan-600 rounded-[2rem] w-fit shadow-xl shadow-cyan-200/20 border border-cyan-100"><Users size={32}/></div>
                                <div className="space-y-2">
                                    <p className="text-cyan-600 font-black uppercase tracking-[0.2em] text-xs">Plan Together</p>
                                    <h3 className="text-5xl font-black text-slate-900 tracking-tight leading-[1.1]">Lên kế hoạch<br />hoàn hảo cùng nhau</h3>
                                </div>
                                <p className="text-xl text-slate-500 leading-relaxed font-medium">
                                    Sử dụng Aeternus để cộng tác lập kế hoạch hành trình, ngân sách và danh sách đồ dùng cùng bạn bè và gia đình.
                                </p>
                                <div className="flex flex-wrap gap-4">
                                    <Button variant="outline" className="px-8 py-6 rounded-2xl border-cyan-100 hover:bg-cyan-50 text-cyan-700 font-bold group">
                                        Khám phá Template <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                                    </Button>
                                </div>
                                <div className="pt-4 flex items-center gap-4">
                                    <div className="flex -space-x-3">
                                        {[1,2,3,4].map(i => (
                                            <div key={i} className={`w-10 h-10 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold shadow-sm i-${i}`}>
                                                {i === 4 ? '+12' : `U${i}`}
                                            </div>
                                        ))}
                                    </div>
                                    <p className="text-sm text-slate-400 font-medium italic">15 người đang cùng tham gia...</p>
                                </div>
                            </div>
                            <div className="flex-1 w-full relative group">
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-cyan-400/5 blur-[80px] group-hover:bg-cyan-400/10 transition-colors" />
                                <div className="relative bg-white p-3 rounded-[3.5rem] shadow-[0_50px_100px_-20px_rgba(6,182,212,0.15)] border border-cyan-100 transform transition-all duration-700 group-hover:rotate-[-1deg] group-hover:scale-[1.02]">
                                    <div className="bg-slate-50 rounded-[3rem] overflow-hidden aspect-[4/3] border border-slate-100 flex flex-col relative">
                                        <div className="h-12 bg-white/50 border-b border-slate-100 flex items-center px-8 gap-4">
                                            <div className="flex gap-2"><div className="w-3 h-3 rounded-full bg-slate-200" /><div className="w-3 h-3 rounded-full bg-slate-200" /><div className="w-3 h-3 rounded-full bg-slate-200" /></div>
                                            <div className="h-5 w-48 bg-slate-200/40 rounded-full mx-auto" />
                                        </div>
                                        <div className="flex-1 p-2 bg-white relative">
                                            <img src="./src/images/share.png" alt="Collaborative Planning" className="w-full h-full object-cover rounded-2xl opacity-90 group-hover:opacity-100 transition-opacity" />
                                            <div className="absolute top-12 right-12 animate-float">
                                                <div className="bg-white/90 backdrop-blur p-4 rounded-2xl shadow-2xl border border-cyan-100 flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-cyan-500 text-white flex items-center justify-center"><Plane size={20}/></div>
                                                    <div className="text-left leading-tight"><p className="text-xs font-black">Chuyến bay</p><p className="text-[10px] text-slate-400">Đã xác nhận</p></div>
                                                </div>
                                            </div>
                                            <div className="absolute bottom-12 left-12 animate-float-delayed">
                                                <div className="bg-slate-900 p-4 rounded-2xl shadow-2xl text-white flex items-center gap-3 border border-white/10">
                                                    <MapPin className="text-cyan-400" size={18}/>
                                                    <div className="text-left leading-tight"><p className="text-xs font-bold">Điểm đến</p><p className="text-[10px] text-slate-400">Paris, France</p></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>


            <section className="py-20 bg-slate-50/50 relative overflow-hidden" >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1400px] h-[1400px] bg-purple-100/30 rounded-full blur-[250px] -z-10" />
                <div className="max-w-[95rem] mx-auto px-10 relative z-10">
                    <div className="text-center mb-25">
                        <motion.div  className="inline-flex items-center gap-5 mb-5 px-8 py-3 rounded-full bg-blue-500 text-[12px] font-bold uppercase tracking-[0.5em] text-white border border-blue-100 shadow-sm">Soft Power</motion.div>
                        <h2 className="text-5xl font-bold text-slate-800 tracking-tighter mb-5 italic leading-none">A complete solution</h2>
                        <p className="text-lg text-gray-600 mb-5">Built for teams and individuals who value clarity and efficiency.</p>

                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {stats.map((stat, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 50, scale: 0.98 }}
                                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ delay: i * 0.15, duration: 1.5 }}
                                viewport={{ once: true }}
                                className="group relative p-8 rounded-[3rem] bg-white border border-white hover:border-pink-100 transition-all duration-1000 overflow-hidden cursor-default shadow-[0_40px_80px_-20px_rgba(0,0,0,0.04)] hover:shadow-[0_60px_100px_-30px_rgba(236,72,153,0.08)]"
                            >
                                <div className="absolute -right-10 -bottom-10 opacity-[0.01] group-hover:opacity-[0.05] transition-opacity duration-[3s] rotate-12 scale-150">
                                    {stat.icon}
                                </div>
                                <div className="relative z-10 space-y-10">
                                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-xl transition-all duration-1000 group-hover:scale-110",
                                        stat.color === 'blue' ? "bg-blue-500 shadow-blue-100" : stat.color === 'purple' ? "bg-purple-500 shadow-purple-100" : "bg-pink-500 shadow-pink-100"
                                    )}>
                                        {React.cloneElement(stat.icon as React.ReactElement, { size: 14, strokeWidth: 3 })}
                                    </div>
                                    <div>
                                        <div className="flex items-baseline gap-4 mb-3">
                                            <p className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight leading-none">{stat.number}</p>
                                            <span className={cn("text-[10px] font-black uppercase tracking-widest opacity-60",
                                                stat.color === 'blue' ? "text-blue-500" : stat.color === 'purple' ? "text-purple-500" : "text-pink-500"
                                            )}>{stat.trend}</span>
                                        </div>
                                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.4em] leading-none">{stat.label}</p>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden border border-white/50">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            whileInView={{ width: "100%" }}
                                            transition={{ duration: 4, delay: 1, ease: [0.22, 1, 0.36, 1] }}
                                            className={cn("h-full",
                                                stat.color === 'blue' ? "bg-blue-400" : stat.color === 'purple' ? "bg-purple-400" : "bg-pink-400"
                                            )}
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mt-10 relative p-[2px] rounded-[4.5rem] bg-gradient-to-br from-blue-600/40 via-transparent to-violet-600/40 overflow-hidden group/main-bento"
                    >
                        <div className="bg-black backdrop-blur-3xl rounded-[calc(4.5rem-2px)] p-20 md:p-32 overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-24 opacity-5 -z-0 transition-transform duration-[3s] group-hover/main-bento:scale-110"><InfinityIcon size={500} className="text-white"/></div>
                            <div className="relative z-10 grid lg:grid-cols-2 gap-24 items-center">
                                <div className="space-y-12">
                                    <h3 className="text-5xl md:text-6xl font-black text-white mb-8 tracking-tighter leading-[0.9]">Sự tiến hóa của<br /><span className="text-blue-500">tri thức số.</span></h3>
                                    <p className="text-xl text-slate-400 font-medium leading-relaxed tracking-tight">
                                        Aeternus không chỉ là một công cụ ghi chú, nó là nền tảng quản trị trí tuệ cho thế hệ đổi mới tiếp theo.
                                    </p>
                                    <Button className="mt-4 bg-blue-500 hover:bg-white-600 shadow-blue-200 px-10 py-7 rounded-[2rem] font-medium text-lg group">
                                        Nâng cấp sự nghiệp ngay
                                    </Button>
                                </div>
                                <div className="grid gap-6">
                                    {[
                                        'Mã hóa End to end',
                                        'Đồng bộ Real-time Sync',
                                        'AI trợ lý ngữ cảnh thông minh',
                                        'Hệ thống quản trị Block linh hoạt'
                                    ].map((text, idx) => (
                                        <div key={idx} className="flex items-center gap-8 p-8 rounded-[2.5rem] bg-white/5 border border-white/10 hover:border-white/25 hover:bg-white/[0.07] transition-all group/item cursor-pointer">
                                            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-xl shadow-blue-500/30 group-hover/item:scale-110 group-hover/item:rotate-12 transition-all"><Check size={20} strokeWidth={4}/></div>
                                            <span className="text-xl font-medium text-slate-300 group-hover/item:text-white transition-colors">{text}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Rv Section */}
            <section className="py-20 bg-purple-50/50 relative overflow-hidden" id="review">
                <TestimonialsSection />
            </section>


            {/* Pricing Section */}
            <section className="py-20 bg-purple-50/50 relative overflow-hidden" id="pricing">
                <div className="max-w-[90rem] mx-auto px-10">
                    <div className="text-center mb-48">
                        <motion.div variants={fadeInUp} className="inline-flex items-center gap-5 mb-5 px-8 py-3 rounded-full bg-white-50 text-[12px] font-bold uppercase tracking-[0.5em] text-pink-400 border border-pink-100 shadow-sm">Pricing</motion.div>
                        <h2 className="text-5xl  font-bold text-riz-800 tracking-tighter mb-2 italic leading-none">Simple, transparent pricing</h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-10 max-w-6xl mx-auto items-stretch">
                        {pricingPlans.map((plan, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                whileHover={{
                                    y: -15,
                                    scale: 1.03,
                                    boxShadow: plan.popular
                                        ? "0 50px 100px -30px rgba(236,72,153,0.15)"
                                        : "0 40px 80px -30px rgba(0,0,0,0.05)"
                                }}
                                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                                viewport={{ once: true }}
                                className={cn(
                                    "p-8 rounded-[3.5rem] bg-white border transition-all relative flex flex-col group/pricing overflow-hidden",
                                    plan.popular
                                        ? "border-pink-200 shadow-xl md:scale-105 z-10"
                                        : "border-slate-100 shadow-sm"
                                )}
                            >
                                {plan.popular && (
                                    <>
                                        <div className="absolute top-0 right-0 p-10 opacity-[0.05] -z-0"><Sparkles size={140} className="text-pink-600" /></div>
                                        <div className="absolute -top-5 left-1/2 transform -translate-x-1/2">
                                            <span className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-8 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-lg">Most Popular</span>
                                        </div>
                                    </>
                                )}

                                <div className="text-center mb-10 relative z-10">
                                    <h3 className="text-xl font-black uppercase italic text-slate-800 mb-6 tracking-tight">{plan.name}</h3>
                                    <div className="mb-6 flex items-baseline justify-center gap-1">
                                        <span className="text-6xl font-extrabold tracking-tighter text-slate-900">{plan.price}</span>
                                        <span className="text-sm font-bold text-slate-400 uppercase">{plan.period}</span>
                                    </div>
                                    <p className="text-[11px] font-semibold text-slate-400 leading-relaxed italic max-w-[180px] mx-auto">{plan.description}</p>
                                </div>

                                <ul className="space-y-4 mb-12 relative z-10 flex-1">
                                    {plan.features.map((feature, fIdx) => (
                                        <li key={fIdx} className="flex items-center gap-4 text-slate-500 font-bold tracking-tight">
                                            <div className="w-6 h-6 rounded-full bg-pink-50 flex items-center justify-center text-pink-500 group-hover/pricing:scale-110 transition-transform">
                                                <Check size={13} strokeWidth={4} />
                                            </div>
                                            <span className="text-m">{feature}</span>
                                        </li>
                                    ))}
                                </ul>

                                <Button
                                    variant={plan.popular ? 'default' : 'outline'}
                                    className="w-full h-16 text-lg rounded-full tracking-tighter font-bold"
                                >
                                    {plan.buttonText}
                                </Button>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>


            {/* CTA SECTION */}
            <section className="py-40 bg-purple-50/50 relative overflow-hidden" >
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-blue-200/40 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
                    <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-purple-200/40 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
                    <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-80 h-80 bg-pink-200/40 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>
                </div>

                <div className="relative max-w-4xl mx-auto text-center px-8">
                    <h2 className="text-5xl md:text-5xl font-extrabold text-slate-900 mb-8 tracking-tighter italic">
                        Ready to transform your <span className="text-purple-600">learning?</span>
                    </h2>
                    <p className="text-xl text-slate-500 font-m mb-12 max-w-2xl mx-auto tracking-tight leading-tight">
                        Join thousands of students who have already upgraded their academic productivity with Aeternus.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-6 justify-center">
                        <Link to="/signup">
                        <Button size="lg" variant="secondary" className="px-12 py-8 text-xl bg-riz hover:bg-white rounded-full tracking-tighter italic font-bold shadow-2xl">
                            Join us now!
                            <ArrowRight className="ml-3 h-6 w-6" />
                        </Button>
                        </Link>
                    </div>
                    <p className="text-sm text-gray-500 mt-4">No commitment • Academic focus • Privacy first</p>
                </div>
            </section>

            <footer className="bg-white pt-24 pb-12 border-t border-slate-100 relative overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-200 to-transparent opacity-20" />
                <div className="max-w-[85rem] mx-auto px-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-16">
                        <div className="lg:col-span-5 space-y-8">
                            <div className="flex items-center gap-3 group cursor-pointer w-fit">
                                <div className="bg-purple-600 p-2.5 rounded-[1.25rem] shadow-lg shadow-purple-100 transition-transform group-hover:rotate-6">
                                    <BookOpen className="h-6 w-6 text-white" />
                                </div>
                                <h1 className="text-2xl font-bold text-slate-900 tracking-tight italic">Aeternus</h1>
                            </div>
                            <p className="text-base font-semibold text-slate-400 leading-snug max-w-sm">
                                The smartest way to organize your thoughts and boost your productivity.
                            </p>
                            <div className="flex gap-5">

                                {[Globe, Terminal, Users].map((Icon, i) => (

                                    <div key={i} className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:text-pink-600 hover:border-pink-200 transition-all cursor-pointer">
                                        <Icon size={18}/>
                                    </div>
                                ))}
                            </div>
                        </div>

             <div className="lg:col-span-4 grid grid-cols-2 gap-8">
                            <div className="space-y-6">
                                <h4 className="font-bold text-slate-900 text-[10px] tracking-[0.2em] opacity-30 uppercase leading-none">Product</h4>
                                <ul className="space-y-4 text-sm font-semibold text-slate-500">
                                    <li><a href="#" className="hover:text-pink-600 transition-all hover:translate-x-1 inline-block">Document</a></li>
                                    <li><a href="#" className="hover:text-pink-600 transition-all hover:translate-x-1 inline-block">Integration</a></li>
                                    <li><a href="#" className="hover:text-pink-600 transition-all hover:translate-x-1 inline-block">Feature</a></li>
                                    <li><a href="#" className="hover:text-pink-600 transition-all hover:translate-x-1 inline-block">Pricing</a></li>
                                </ul>
                            </div>
                            <div className="space-y-6">
                                <h4 className="font-bold text-slate-900 text-[10px] tracking-[0.2em] opacity-30 uppercase leading-none">Support</h4>
                                <ul className="space-y-4 text-sm font-semibold text-slate-500">
                                    <li><a href="#" className="hover:text-purple-600 transition-all hover:translate-x-1 inline-block">Help center</a></li>
                                    <li><a href="#" className="hover:text-purple-600 transition-all hover:translate-x-1 inline-block">Security</a></li>
                                    <li><a href="#" className="hover:text-purple-600 transition-all hover:translate-x-1 inline-block">Privacy</a></li>
                                </ul>
                            </div>
                        </div>
                        <div className="lg:col-span-3 space-y-6">
                            <h4 className="font-bold text-slate-900 text-[10px] tracking-[0.2em] opacity-30 uppercase leading-none">Stay up to date</h4>
                            <div className="relative group max-w-xs">
                                <input
                                    type="email"
                                    placeholder="Email address"
                                    className="w-full bg-white border border-slate-100 rounded-full px-6 py-3 text-sm focus:ring-4 focus:ring-pink-50 focus:border-pink-200 outline-none transition-all shadow-sm font-semibold placeholder:text-slate-300"
                                />
                                <button className="absolute right-2 top-2 p-2 bg-purple-600 text-white rounded-full shadow-md hover:scale-105 active:scale-95 transition-all">
                                    <Send size={18} strokeWidth={3} />
                                </button>
                            </div>
                            <p className="text-[10px] font-semibold text-slate-300">Join 10,000+ creators and students.</p>
                        </div>
                    </div>
                    <div className="pt-10 border-t border-slate-50 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-400 text-[10px] font-bold tracking-[0.2em] ">
                        <div className="flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Network operational</span>
                        </div>
                        <span className="opacity-50 text-[9px]">© 2024 Aeternus.</span>
                        <div className="flex gap-10">
                            <a href="#" className="hover:text-slate-900 transition-colors">Privacy</a>
                            <a href="#" className="hover:text-slate-900 transition-colors">Terms</a>
                        </div>
                    </div>
                </div>
            </footer>

                <style>{`
                @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-25px); } }
                .animate-float { animation: float 8s ease-in-out infinite; }
                @keyframes blob { 0% { transform: translate(0,0) scale(1); } 33% { transform: translate(30px,-50px) scale(1.1); } 66% { transform: translate(-20px,20px) scale(0.9); } 100% { transform: translate(0,0) scale(1); } }
                .animate-blob { animation: blob 10s infinite; }
                body { scroll-behavior: smooth; }
            `}</style>
        </div>
    );
};
export default LandingPage;
