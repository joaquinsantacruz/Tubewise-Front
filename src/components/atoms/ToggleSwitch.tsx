interface ToggleSwitchProps {
  checked: boolean;
  onChange: (newVal: boolean) => void;
}
const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ checked, onChange }) => (
  <label className="relative inline-flex items-center cursor-pointer">
    <input
      type="checkbox"
      checked={checked}
      onChange={() => onChange(!checked)}
      className="sr-only peer"
    />
    <div className="
      w-11 h-6
      bg-gray-200
      rounded-full
      peer-focus:ring-2 peer-focus:ring-offset-2
      peer-checked:bg-gray-600
      transition-colors
      relative
    ">
      <span className={`
        block
        bg-white
        w-5 h-5
        rounded-full
        transform
        transition-transform
        ${checked ? 'translate-x-5' : 'translate-x-0'}
        absolute top-0.5 left-0.5
      `} />
    </div>
  </label>
);

export default ToggleSwitch;