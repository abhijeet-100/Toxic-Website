
export type Category = 'BYPASS' | 'PANEL' | 'USER-PASS';

export interface Post {
  id: string;
  title: string;
  url: string;
  description: string;
  category: Category;
  createdAt: number;
  analytics?: {
    impressions: number;
    clicks: number;
  };
}

export interface CommunityInfo {
  name: string;
  about: string;
}

export type ViewState = 'USER_FEED' | 'ADMIN_DASHBOARD' | 'DOWNLOAD_FLOW' | 'ABOUT';
