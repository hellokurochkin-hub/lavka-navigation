// Keep the phone presentation across rotation; a narrow desktop window is still a stand.
export function isPhonePresentation({forced=false,userAgent='',mobile=false,coarse=false,width=0,height=0}={}) {
  return forced || mobile || /iPhone|iPod|Android.*Mobile/i.test(userAgent) ||
    (coarse && width>0 && height>0 && Math.min(width,height)<=600);
}
