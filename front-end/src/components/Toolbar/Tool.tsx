import { AlignLeft, Bold, ChevronDown, Code, FontSize, Home, Info, Italic, Link, List, MessageSquare, MoreHorizontal, Palette, Sparkles, Strikethrough, Underline } from "@/components/icons";

export const Tool = () => {
  return (
    <div
      className="relative w-[760px] h-[46px] bg-gray-50 rounded-md border border-solid border-gray-200"
    >
      {/* Explain Button */}
      <button className="absolute top-[7px] left-[9px] w-[88px] h-8 rounded hover:bg-gray-100 transition-colors">
        <div className="absolute top-2 left-[34px] text-gray-700 text-[13.3px] font-medium">
          Explain
        </div>
        <div className="absolute top-2 left-[7px] w-4 h-4 opacity-[0.81]">
          <Info className="w-full h-full" />
        </div>
      </button>

      {/* Ask AI Button */}
      <button className="absolute top-[7px] left-[101px] w-[65px] h-8 rounded hover:bg-gray-100 transition-colors">
        <div className="absolute top-2 left-[24px] text-gray-700 text-[13.1px] font-medium">
          Ask AI
        </div>
        <div className="absolute top-[9px] left-[6px] w-3.5 h-3.5 opacity-[0.59]">
          <Sparkles className="w-full h-full" />
        </div>
      </button>

      {/* Comment Button */}
      <button className="absolute top-[7px] left-[182px] w-[103px] h-8 rounded hover:bg-gray-100 transition-colors">
        <div className="absolute top-2 left-7 text-gray-700 text-[13px] font-medium">
          Comment
        </div>
        <div className="absolute top-2 left-2.5 w-4 h-4">
          <MessageSquare className="w-full h-full" />
        </div>
      </button>

      {/* Divider */}
      <div className="absolute top-4 left-[301px] w-px h-3.5 bg-gray-300"></div>

      {/* Text Button with Dropdown */}
      <button className="absolute top-[7px] left-[321px] w-[62px] h-8 rounded hover:bg-gray-100 transition-colors">
        <div className="absolute top-2 left-[10px] text-gray-700 text-[12.5px] font-medium">
          Text
        </div>
        <div className="absolute top-[10px] left-[46px] w-3 h-3">
          <ChevronDown className="w-full h-full" />
        </div>
      </button>

      {/* Text Formatting Buttons */}
      <div className="absolute top-[7px] left-[397px] flex items-center space-x-0">
        {/* Bold */}
        <button className="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-100 transition-colors">
          <Bold size={16} className="text-gray-700" />
        </button>

        {/* Italic */}
        <button className="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-100 transition-colors">
          <Italic size={16} className="text-gray-700" />
        </button>

        {/* Underline */}
        <button className="w-8 h-8 flex items-center justify-center rounded bg-white hover:bg-gray-100 transition-colors">
          <Underline size={16} className="text-gray-700" />
        </button>

        {/* Strikethrough */}
        <button className="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-100 transition-colors">
          <Strikethrough size={16} className="text-gray-700" />
        </button>

        {/* Code */}
        <button className="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-100 transition-colors">
          <Code className="w-4 h-4" />
        </button>

        {/* Link */}
        <button className="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-100 transition-colors">
          <Link className="w-4 h-4" />
        </button>
      </div>

      {/* Divider */}
      <div className="absolute top-4 left-[542px] w-px h-3.5 bg-gray-300"></div>

      {/* Alignment Buttons */}
      <div className="absolute top-[7px] left-[555px] flex items-center space-x-0">
        {/* Align Left */}
        <button className="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-100 transition-colors">
          <AlignLeft className="w-4 h-4" />
        </button>

        {/* Bullet List */}
        <button className="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-100 transition-colors">
          <List className="w-4 h-4" />
        </button>

        {/* More Options */}
        <button className="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-100 transition-colors">
          <Home className="w-4 h-4" />
        </button>
      </div>

      {/* Font Size Button */}
      <button className="absolute top-[7px] left-[643px] w-12 h-8 rounded hover:bg-gray-100 transition-colors flex items-center justify-center">
        <FontSize size={16} className="text-gray-700" />
        <ChevronDown className="w-3 h-3 ml-1" />
      </button>

      {/* Color Button */}
      <button className="absolute top-[7px] left-[699px] w-8 h-8 rounded hover:bg-gray-100 transition-colors flex items-center justify-center">
        <Palette className="w-4 h-4" />
      </button>

      {/* More Options Button */}
      <button className="absolute top-[9px] right-1.5 w-7 h-6 rounded hover:bg-gray-100 transition-colors flex items-center justify-center">
        <MoreHorizontal className="w-4 h-4 rotate-90" />
      </button>
    </div>
  );
};

export default Tool;