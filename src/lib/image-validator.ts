export async function validateImageUrl(url: string): Promise<boolean> {
  if (!url) return false;
  
  try {
    // بنعمل طلب HEAD عشان نتأكد إنه الرابط موجود ويرجع صورة
    const res = await fetch(url, { method: 'HEAD' });
    
    if (!res.ok) return false;
    
    const contentType = res.headers.get('content-type');
    return contentType ? contentType.startsWith('image/') : false;
  } catch {
    return false;
  }
}