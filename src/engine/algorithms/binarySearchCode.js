// Real code for Binary Search on a sorted array: the index of `target`, or -1.
// Pseudocode line 0 sorts the input first, which the app does and the function does not.
// See bubbleSortCode.js for what `map` means.
export const binarySearchCode = {
  cpp: {
    source: `int binarySearch(const std::vector<int>& a, int target) {
    int low = 0, high = (int)a.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
    map: [null, 1, 2, 3, 4, 5, 6, 8],
  },
  c: {
    source: `int binarySearch(const int a[], int n, int target) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
    map: [null, 1, 2, 3, 4, 5, 6, 8],
  },
  java: {
    source: `static int binarySearch(int[] a, int target) {
    int low = 0, high = a.length - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
    map: [null, 1, 2, 3, 4, 5, 6, 8],
  },
  js: {
    source: `function binarySearch(a, target) {
  let low = 0, high = a.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (a[mid] === target) return mid;
    if (a[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
    map: [null, 1, 2, 3, 4, 5, 6, 8],
  },
  python: {
    source: `def binary_search(a, target):
    low, high = 0, len(a) - 1
    while low <= high:
        mid = (low + high) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
    map: [null, 1, 2, 3, 4, 6, 9, 10],
  },
}
