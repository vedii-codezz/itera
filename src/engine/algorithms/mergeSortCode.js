// Real code for Merge Sort. See bubbleSortCode.js for what `map` means.
export const mergeSortCode = {
  cpp: {
    source: `void mergeSort(std::vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int mid = lo + (hi - lo) / 2;
    mergeSort(a, lo, mid);
    mergeSort(a, mid + 1, hi);
    std::vector<int> left(a.begin() + lo, a.begin() + mid + 1);
    std::vector<int> right(a.begin() + mid + 1, a.begin() + hi + 1);
    size_t i = 0, j = 0;
    int k = lo;
    while (i < left.size() && j < right.size()) {
        if (left[i] <= right[j]) a[k++] = left[i++];
        else a[k++] = right[j++];
    }
    while (i < left.size()) a[k++] = left[i++];
    while (j < right.size()) a[k++] = right[j++];
}`,
    map: [0, 1, 2, 3, 4, 5, 9, 10, 10, 11, 13, 15],
  },
  c: {
    source: `void mergeSort(int a[], int lo, int hi) {
    if (lo >= hi) return;
    int mid = lo + (hi - lo) / 2;
    mergeSort(a, lo, mid);
    mergeSort(a, mid + 1, hi);
    int nl = mid - lo + 1, nr = hi - mid;
    int *left = malloc(nl * sizeof(int));
    int *right = malloc(nr * sizeof(int));
    memcpy(left, a + lo, nl * sizeof(int));
    memcpy(right, a + mid + 1, nr * sizeof(int));
    int i = 0, j = 0, k = lo;
    while (i < nl && j < nr) {
        if (left[i] <= right[j]) a[k++] = left[i++];
        else a[k++] = right[j++];
    }
    while (i < nl) a[k++] = left[i++];
    while (j < nr) a[k++] = right[j++];
    free(left);
    free(right);
}`,
    map: [0, 1, 2, 3, 4, 8, 11, 12, 12, 13, 15, 19],
  },
  java: {
    source: `static void mergeSort(int[] a, int lo, int hi) {
    if (lo >= hi) return;
    int mid = lo + (hi - lo) / 2;
    mergeSort(a, lo, mid);
    mergeSort(a, mid + 1, hi);
    int[] left = Arrays.copyOfRange(a, lo, mid + 1);
    int[] right = Arrays.copyOfRange(a, mid + 1, hi + 1);
    int i = 0, j = 0, k = lo;
    while (i < left.length && j < right.length) {
        if (left[i] <= right[j]) a[k++] = left[i++];
        else a[k++] = right[j++];
    }
    while (i < left.length) a[k++] = left[i++];
    while (j < right.length) a[k++] = right[j++];
}`,
    map: [0, 1, 2, 3, 4, 5, 8, 9, 9, 10, 12, 14],
  },
  js: {
    source: `function mergeSort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return;
  const mid = Math.floor((lo + hi) / 2);
  mergeSort(a, lo, mid);
  mergeSort(a, mid + 1, hi);
  const left = a.slice(lo, mid + 1);
  const right = a.slice(mid + 1, hi + 1);
  let i = 0, j = 0, k = lo;
  while (i < left.length && j < right.length) {
    a[k++] = left[i] <= right[j] ? left[i++] : right[j++];
  }
  while (i < left.length) a[k++] = left[i++];
  while (j < right.length) a[k++] = right[j++];
}`,
    map: [0, 1, 2, 3, 4, 5, 8, 9, 9, 9, 11, 13],
  },
  python: {
    source: `def merge_sort(a, lo=0, hi=None):
    if hi is None:
        hi = len(a) - 1
    if lo >= hi:
        return
    mid = (lo + hi) // 2
    merge_sort(a, lo, mid)
    merge_sort(a, mid + 1, hi)
    left, right = a[lo:mid + 1], a[mid + 1:hi + 1]
    i = j = 0
    k = lo
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            a[k] = left[i]
            i += 1
        else:
            a[k] = right[j]
            j += 1
        k += 1
    a[k:hi + 1] = left[i:] + right[j:]`,
    map: [0, 3, 5, 6, 7, 8, 11, 12, 13, 16, 19, null],
  },
}
