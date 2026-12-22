// Real code for Kadane's algorithm: the largest sum of a run of neighbours, for a non-empty array.
// See bubbleSortCode.js for what `map` means.
export const kadaneCode = {
  cpp: {
    source: `int maxSubarray(const std::vector<int>& a) {
    int current = a[0], best = a[0];
    for (size_t i = 1; i < a.size(); i++) {
        if (a[i] > current + a[i]) {
            current = a[i];
        } else {
            current = current + a[i];
        }
        if (current > best) {
            best = current;
        }
    }
    return best;
}`,
    map: [1, 2, 3, 4, 6, 8, 9, 12],
  },
  c: {
    source: `int maxSubarray(const int a[], int n) {
    int current = a[0], best = a[0];
    for (int i = 1; i < n; i++) {
        if (a[i] > current + a[i]) {
            current = a[i];
        } else {
            current = current + a[i];
        }
        if (current > best) {
            best = current;
        }
    }
    return best;
}`,
    map: [1, 2, 3, 4, 6, 8, 9, 12],
  },
  java: {
    source: `static int maxSubarray(int[] a) {
    int current = a[0], best = a[0];
    for (int i = 1; i < a.length; i++) {
        if (a[i] > current + a[i]) {
            current = a[i];
        } else {
            current = current + a[i];
        }
        if (current > best) {
            best = current;
        }
    }
    return best;
}`,
    map: [1, 2, 3, 4, 6, 8, 9, 12],
  },
  js: {
    source: `function maxSubarray(a) {
  let current = a[0], best = a[0];
  for (let i = 1; i < a.length; i++) {
    if (a[i] > current + a[i]) {
      current = a[i];
    } else {
      current = current + a[i];
    }
    if (current > best) {
      best = current;
    }
  }
  return best;
}`,
    map: [1, 2, 3, 4, 6, 8, 9, 12],
  },
  python: {
    source: `def max_subarray(a):
    current = best = a[0]
    for i in range(1, len(a)):
        if a[i] > current + a[i]:
            current = a[i]
        else:
            current = current + a[i]
        if current > best:
            best = current
    return best`,
    map: [1, 2, 3, 4, 6, 7, 8, 9],
  },
}
