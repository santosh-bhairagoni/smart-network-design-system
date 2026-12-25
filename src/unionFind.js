export class UnionFind {
  constructor(ids) {
    this.parent = Object.fromEntries(ids.map((id) => [id, id]))
    this.rank = Object.fromEntries(ids.map((id) => [id, 0]))
  }

  find(id) {
    if (this.parent[id] !== id) this.parent[id] = this.find(this.parent[id])
    return this.parent[id]
  }

  union(first, second) {
    const rootFirst = this.find(first)
    const rootSecond = this.find(second)
    if (rootFirst === rootSecond) return false
    if (this.rank[rootFirst] < this.rank[rootSecond]) this.parent[rootFirst] = rootSecond
    else if (this.rank[rootFirst] > this.rank[rootSecond]) this.parent[rootSecond] = rootFirst
    else { this.parent[rootSecond] = rootFirst; this.rank[rootFirst] += 1 }
    return true
  }

  components(ids) {
    return new Map(ids.map((id) => [id, this.find(id)]))
  }
}
