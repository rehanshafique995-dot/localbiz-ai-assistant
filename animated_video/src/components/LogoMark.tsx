import {colors} from '../styles/theme';

type LogoMarkProps = {
  size?: number;
  dark?: boolean;
};

export const LogoMark = ({size = 58, dark = false}: LogoMarkProps) => {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 18,
        display: 'grid',
        placeItems: 'center',
        background: dark
          ? 'linear-gradient(135deg, #2563EB, #0EA5E9)'
          : 'linear-gradient(135deg, #DBEAFE, #FFFFFF)',
        color: dark ? '#FFFFFF' : colors.blue,
        fontSize: Math.round(size * 0.38),
        fontWeight: 900,
        letterSpacing: -1,
        boxShadow: dark
          ? '0 18px 44px rgba(37, 99, 235, 0.34)'
          : '0 16px 36px rgba(37, 99, 235, 0.18)',
        border: dark ? '1px solid rgba(255,255,255,0.16)' : `1px solid ${colors.border}`,
      }}
    >
      LB
    </div>
  );
};
