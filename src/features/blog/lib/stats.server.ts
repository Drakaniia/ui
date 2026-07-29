export async function getPostStats(_slug: string) {
  void _slug;

  return {
    views: 0,
    comments: 0,
  };
}

export async function incrementView(_slug: string, _ipAddress?: string) {
  void _slug;
  void _ipAddress;

  return { views: 0 };
}
