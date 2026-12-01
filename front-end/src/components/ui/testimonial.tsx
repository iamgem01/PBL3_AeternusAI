import React, { useState, useEffect } from 'react';
import { motion } from "framer-motion";
import { Sun, Moon } from "@/components/icons";

interface Testimonial {
    text: string;
    image: string;
    name: string;
    role: string;
}

const  testimonials: Testimonial[] = [
    {
        text: "Aeternus đã tái định nghĩa hoàn toàn cách chúng tôi quản lý tri thức. Khả năng kết nối các khối dữ liệu rời rạc thành một mạng lưới thông tin có chiều sâu thật sự đáng kinh ngạc.",
        image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150",
        name: "Briana Patton",
        role: "Giám đốc Vận hành",
    },
    {
        text: "Việc triển khai Aeternus diễn ra cực kỳ mượt mà. Giao diện tùy biến và tối giản giúp đội ngũ của tôi không còn cảm thấy áp lực khi phải đối mặt với lượng thông tin khổng lồ.",
        image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150&h=150",
        name: "Bilal Ahmed",
        role: "Quản lý CNTT",
    },
    {
        text: "Đội ngũ hỗ trợ của Aeternus rất xuất sắc. Họ không chỉ bán phần mềm, họ đồng hành cùng chúng tôi để xây dựng một văn hóa làm việc không rào cản và hoàn toàn bảo mật.",
        image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150&h=150",
        name: "Saman Malik",
        role: "Trưởng nhóm Trải nghiệm Khách hàng",
    },
    {
        text: "Sự tích hợp liền mạch giữa AI và soạn thảo văn bản giúp CEO như tôi tiết kiệm hàng giờ mỗi tuần. Tôi có thể nắm bắt ý chính của cả một dự án chỉ trong vài giây.",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150",
        name: "Omar Raza",
        role: "CEO & Nhà sáng lập",
    },
    {
        text: "Tính năng bảo mật Zero-Knowledge là lý do lớn nhất chúng tôi chọn Aeternus. Chúng tôi hoàn toàn an tâm khi biết rằng di sản tri thức của mình được bảo vệ tuyệt đối.",
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150&h=150",
        name: "Zainab Hussain",
        role: "Quản lý Dự án Chiến lược",
    },

    {
        text: "Aeternus vượt xa mong đợi về hiệu suất làm việc nhóm. Mọi thành viên đều được cập nhật thời gian thực, loại bỏ hoàn toàn tình trạng sai lệch thông tin trong dự án.",
        image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150&h=150",
        name: "Aliza Khan",
        role: "Chuyên gia Phân tích Doanh nghiệp",
    },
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
        text: "Hệ thống tag và liên kết ngược (backlinks) của Aeternus giúp chiến dịch marketing của chúng tôi trở nên nhất quán hơn bao giờ hết. Một trợ lý thông minh thật sự.",
        image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150&h=150",
        name: "Farhan Siddiqui",
        role: "Giám đốc Marketing",
    },
    {
        text: "Giải pháp toàn diện nhất mà tôi từng sử dụng. Họ hiểu nhu cầu của người dùng hiện đại: nhanh, mượt và đầy cảm hứng sáng tạo.",
        image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150&h=150",
        name: "Sana Sheikh",
        role: "Quản lý Kinh doanh",
    },
    {
        text: "Tăng trưởng hiệu suất làm việc lên đến 40% kể từ khi áp dụng Aeternus. Đây không chỉ là công cụ, đây là lợi thế cạnh tranh của chúng tôi.",
        image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150&h=150",
        name: "Hassan Ali",
        role: "Quản lý Thương mại Điện tử",
    },
];

const firstColumn = testimonials.slice(0, 3);
const secondColumn = testimonials.slice(3, 6);
const thirdColumn = testimonials.slice(6, 9);

const TestimonialsColumn = (props: {
    className?: string;
    testimonials: Testimonial[];
    duration?: number;
}) => {
    return (
        <div className={props.className}>
            <motion.ul
                animate={{
                    translateY: "-50%",
                }}
                transition={{
                    duration: props.duration || 10,
                    repeat: Infinity,
                    ease: "linear",
                    repeatType: "loop",
                }}
                className="flex flex-col gap-6 pb-6 bg-transparent transition-colors duration-300 list-none m-0 p-0"
            >
                {[
                    ...new Array(2).fill(0).map((_, index) => (
                        <React.Fragment key={index}>
                            {props.testimonials.map(({ text, image, name, role }, i) => (
                                <motion.li
                                    key={`${index}-${i}`}
                                    aria-hidden={index === 1 ? "true" : "false"}
                                    tabIndex={index === 1 ? -1 : 0}
                                    whileHover={{
                                        scale: 1.03,
                                        y: -8,
                                        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.12), 0 10px 10px -5px rgba(0, 0, 0, 0.04), 0 0 0 1px rgba(0, 0, 0, 0.05)",
                                        transition: { type: "spring", stiffness: 400, damping: 17 }
                                    }}
                                    whileFocus={{
                                        scale: 1.03,
                                        y: -8,
                                        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.12), 0 10px 10px -5px rgba(0, 0, 0, 0.04), 0 0 0 1px rgba(0, 0, 0, 0.05)",
                                        transition: { type: "spring", stiffness: 400, damping: 17 }
                                    }}
                                    className="p-10 rounded-3xl border border-neutral-200 dark:border-neutral-800 shadow-lg shadow-black/5 max-w-xs w-full bg-white dark:bg-neutral-900 transition-all duration-300 cursor-default select-none group focus:outline-none focus:ring-2 focus:ring-primary/30"
                                >
                                    <blockquote className="m-0 p-0">
                                        <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed font-normal m-0 transition-colors duration-300">
                                            {text}
                                        </p>
                                        <footer className="flex items-center gap-3 mt-6">
                                            <img
                                                width={40}
                                                height={40}
                                                src={image}
                                                alt={`Avatar of ${name}`}
                                                className="h-10 w-10 rounded-full object-cover ring-2 ring-neutral-100 dark:ring-neutral-800 group-hover:ring-primary/30 transition-all duration-300 ease-in-out"
                                            />
                                            <div className="flex flex-col">
                                                <cite className="font-semibold not-italic tracking-tight leading-5 text-neutral-900 dark:text-white transition-colors duration-300">
                                                    {name}
                                                </cite>
                                                <span className="text-sm leading-5 tracking-tight text-neutral-500 dark:text-neutral-500 mt-0.5 transition-colors duration-300">
                          {role}
                        </span>
                                            </div>
                                        </footer>
                                    </blockquote>
                                </motion.li>
                            ))}
                        </React.Fragment>
                    )),
                ]}
            </motion.ul>
        </div>
    );
};

const TestimonialsSection = () => {
    return (
        <section
            aria-labelledby="testimonials-heading"
            className="bg-transparent py-24 relative overflow-hidden"
        >
            <motion.div
                initial={{ opacity: 0, y: 50, rotate: -2 }}
                whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                    duration: 1.2,
                    ease: [0.16, 1, 0.3, 1],
                    opacity: { duration: 0.8 }
                }}
                className="container px-4 z-10 mx-auto"
            >
                <div className="flex flex-col items-center justify-center max-w-[540px] mx-auto mb-16">
                    <div className="flex justify-center">
                        <div className="border border-neutral-300 dark:border-neutral-700 py-1 px-4 rounded-full text-xs font-semibold tracking-wide uppercase text-neutral-600 dark:text-neutral-400 bg-neutral-100/50 dark:bg-neutral-800/50 transition-colors">
                            Testimonials
                        </div>
                    </div>

                    <h2 id="testimonials-heading" className="text-4xl md:text-5xl font-extrabold tracking-tight mt-6 text-center text-neutral-900 dark:text-white transition-colors">
                        What our users say
                    </h2>
                    <p className="text-center mt-5 text-neutral-500 dark:text-neutral-400 text-lg leading-relaxed max-w-sm transition-colors">
                        Discover how thousands of teams streamline their operations with our platform.
                    </p>
                </div>

                <div
                    className="flex justify-center gap-6 mt-10 [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_90%,transparent)] max-h-[740px] overflow-hidden"
                    role="region"
                    aria-label="Scrolling Testimonials"
                >
                    <TestimonialsColumn testimonials={firstColumn} duration={15} />
                    <TestimonialsColumn testimonials={secondColumn} className="hidden md:block" duration={19} />
                    <TestimonialsColumn testimonials={thirdColumn} className="hidden lg:block" duration={17} />
                </div>
            </motion.div>
        </section>
    );
};

// export default function App() {
//     const [isDark, setIsDark] = useState(false);
//
//     useEffect(() => {
//         if (isDark) {
//             document.documentElement.classList.add('dark');
//         } else {
//             document.documentElement.classList.remove('dark');
//         }
//     }, [isDark]);
//
//     return (
//         <div className="w-screen min-h-screen bg-white dark:bg-neutral-950 transition-colors duration-300 flex flex-col justify-center relative selection:bg-primary selection:text-white">
//             {/* Dark Mode Toggle */}
//             <button
//                 onClick={() => setIsDark(!isDark)}
//                 className="fixed top-6 right-6 z-50 p-3 rounded-full bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-100 border border-neutral-200 dark:border-neutral-800 shadow-xl hover:scale-110 transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary/50"
//                 aria-label="Toggle Dark Mode"
//             >
//                 {isDark ? <Sun size={20} /> : <Moon size={20} />}
//             </button>
//
//             <TestimonialsSection />
//         </div>
//     );
// }
