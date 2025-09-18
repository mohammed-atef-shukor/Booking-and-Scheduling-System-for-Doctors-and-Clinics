export interface DoctorsProfileRequest {
    QueryParameter?: string;  // optional search/filter text
    SortColumn?: string;      // column to sort by
    SortOrder?: 'asc' | 'desc'; // sorting order
    PageSize: number;         // number of items per page (required)
    Page: number;             // current page index (required)
}
