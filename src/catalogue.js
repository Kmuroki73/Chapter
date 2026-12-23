const SEARCH_FIELDS = "key,title,author_name,first_publish_year,cover_i,edition_count,isbn,publisher,number_of_pages_median,subject,language";
export function coverUrl(doc,size){
  if(doc && doc.cover_i) return "https://covers.openlibrary.org/b/id/"+doc.cover_i+"-"+(size || "M")+".jpg";
  return "/book-placeholder.svg";
}
export async function searchBooks(query,signal){
  const q = String(query || "").trim();
  if(!q) return [];
  const isbn = /^[0-9Xx-]{10,17}$/.test(q);
  const params = new URLSearchParams();
  params.set(isbn ? "isbn" : "q",q);
  params.set("limit","16");
  params.set("fields",SEARCH_FIELDS);
  const response = await fetch("https://openlibrary.org/search.json?"+params.toString(),{signal,headers:{Accept:"application/json"}});
  if(!response.ok) throw new Error("Open Library search is unavailable right now.");
  const data = await response.json();
  return Array.isArray(data.docs) ? data.docs : [];
}
export async function getEditions(workKey,signal){
  const key = String(workKey || "");
  if(!key.startsWith("/works/")) return [];
  const response = await fetch("https://openlibrary.org"+key+"/editions.json?limit=30",{signal,headers:{Accept:"application/json"}});
  if(!response.ok) throw new Error("Edition information could not be loaded.");
  const data = await response.json();
  return Array.isArray(data.entries) ? data.entries : [];
}
export function mapBook(doc,edition){
  const e = edition || {};
  const title = e.title || doc.title || "Untitled book";
  const author = (doc.author_name || []).slice(0,3).join(", ") || "Author not listed";
  const isbn = (e.isbn_13 || doc.isbn || e.isbn_10 || [])[0] || "";
  const pages = e.number_of_pages || doc.number_of_pages_median || null;
  const publisher = (e.publishers || doc.publisher || [])[0] || "";
  const yearText = e.publish_date || doc.first_publish_year || "";
  const year = String(yearText).match(/\d{4}/);
  return {
    source_key:e.key || doc.key,
    work_key:doc.key,
    title,author,
    cover_url:(e.covers && e.covers[0] ? "https://covers.openlibrary.org/b/id/"+e.covers[0]+"-M.jpg" : coverUrl(doc)),
    isbn,pages,publisher,publication_year:year ? Number(year[0]) : null,
    format:e.physical_format || e.physical_format_detail || "Not listed",
    subjects:(doc.subject || []).slice(0,8),
    edition_title:e.title || ""
  };
}
