def linear_search(arr, target):
    """
    Search for a target value by checking each element
    from left to right.

    Returns the index if found, otherwise -1.
    """

    for i, element in enumerate(arr):
        if element == target:
            return i

    return -1

def binary_search(arr, target):
    """
    Search for a target value in a sorted array
    by repeatedly dividing the search space in half.

    Returns the index if found, otherwise -1.
    """

    low = 0
    high = len(arr) - 1

    while low <= high:
        mid = (low + high) // 2

        if arr[mid] == target:
            return mid

        elif arr[mid] < target:
            low = mid + 1

        else:
            high = mid - 1

    return -1

def ternary_search(arr, target):
    """
    Search for a target value in a sorted array
    by dividing the search space into three parts.

    Returns the index if found, otherwise -1.
    """

    left = 0
    right = len(arr) - 1

    while left <= right:

        mid1 = left + (right - left) // 3
        mid2 = right - (right - left) // 3

        if arr[mid1] == target:
            return mid1

        elif arr[mid2] == target:
            return mid2

        elif target < arr[mid1]:
            right = mid1 - 1

        elif target > arr[mid2]:
            left = mid2 + 1

        else:
            left = mid1 + 1
            right = mid2 - 1

    return -1

def exponential_search(arr, target):
    """
    Search for a target value in a sorted array
    by exponentially increasing the search range,
    then performing binary search within that range.

    Returns the index if found, otherwise -1.
    """

    n = len(arr)

    if n == 0:
        return -1

    if arr[0] == target:
        return 0

    # Find the search range.
    i = 1

    while i < n and arr[i] <= target:
        i *= 2

    # Perform Binary Search within the identified range.
    left = i // 2
    right = min(i, n - 1)

    while left <= right:

        mid = (left + right) // 2

        if arr[mid] == target:
            return mid

        elif arr[mid] < target:
            left = mid + 1

        else:
            right = mid - 1

    return -1

def interpolation_search(arr, target):
    """
    Search for a target value in a sorted array
    using an estimated position based on the target value.

    Returns the index if found, otherwise -1.
    """

    low = 0
    high = len(arr) - 1

    while low <= high and arr[low] <= target <= arr[high]:

        # Handle arrays where all remaining values are equal.
        if arr[low] == arr[high]:
            if arr[low] == target:
                return low
            return -1

        # Estimate the target's position.
        pos = low + (
            (target - arr[low]) * (high - low)
        ) // (arr[high] - arr[low])

        if arr[pos] == target:
            return pos

        elif arr[pos] < target:
            low = pos + 1

        else:
            high = pos - 1

    return -1

import math


def jump_search(arr, target):
    """
    Search for a target value in a sorted array
    by jumping through fixed-size blocks, then
    performing a linear search within the identified block.

    Returns the index if found, otherwise -1.
    """

    n = len(arr)

    if n == 0:
        return -1

    # Determine the jump size.
    step = int(math.sqrt(n))
    previous = 0

    # Jump through the array by blocks.
    while previous < n and arr[min(step, n) - 1] < target:
        previous = step
        step += int(math.sqrt(n))

        if previous >= n:
            return -1

    # Perform linear search within the identified block.
    end = min(step, n)

    while previous < end:
        if arr[previous] == target:
            return previous

        if arr[previous] > target:
            return -1

        previous += 1

    return -1
