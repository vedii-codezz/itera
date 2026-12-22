// Real code for Bubble Sort. `map[i]` is the line of `source` (0-based) that pseudocode line i points at;
// null means no line of its own, and the nearest mapped line is shown (see ../codeLine.js).
export const bubbleSortCode = {
  cpp: {
    source: `void bubbleSort(std::vector<int>& a) {
    int n = a.size();
    for (int pass = 0; pass < n - 1; pass++) {
        bool swapped = false;
        for (int i = 0; i < n - 1 - pass; i++) {
            if (a[i] > a[i + 1]) {
                std::swap(a[i], a[i + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`,
    map: [2, 3, 4, 5, 6, 7, 10, 12],
  },
  c: {
    source: `void bubbleSort(int a[], int n) {
    for (int pass = 0; pass < n - 1; pass++) {
        int swapped = 0;
        for (int i = 0; i < n - 1 - pass; i++) {
            if (a[i] > a[i + 1]) {
                int tmp = a[i];
                a[i] = a[i + 1];
                a[i + 1] = tmp;
                swapped = 1;
            }
        }
        if (!swapped) break;
    }
}`,
    map: [1, 2, 3, 4, 5, 8, 11, 13],
  },
  java: {
    source: `static void bubbleSort(int[] a) {
    int n = a.length;
    for (int pass = 0; pass < n - 1; pass++) {
        boolean swapped = false;
        for (int i = 0; i < n - 1 - pass; i++) {
            if (a[i] > a[i + 1]) {
                int tmp = a[i];
                a[i] = a[i + 1];
                a[i + 1] = tmp;
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`,
    map: [2, 3, 4, 5, 6, 9, 12, 14],
  },
  js: {
    source: `function bubbleSort(a) {
  const n = a.length;
  for (let pass = 0; pass < n - 1; pass++) {
    let swapped = false;
    for (let i = 0; i < n - 1 - pass; i++) {
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
}`,
    map: [2, 3, 4, 5, 6, 7, 10, 12],
  },
  python: {
    source: `def bubble_sort(a):
    n = len(a)
    for p in range(n - 1):
        swapped = False
        for i in range(n - 1 - p):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                swapped = True
        if not swapped:
            break`,
    map: [2, 3, 4, 5, 6, 7, 8, null],
  },
}
