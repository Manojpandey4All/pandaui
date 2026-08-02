// The default data layer. Ids travel in the query for reads and in the body for
// mutations:
//   list      GET    /{resource}?page&limit&…filters
//   load      GET    /{resource}?id={id}
//   save      POST   /{resource} { ...data }  ·  PUT /{resource} { id, ...data }
//   deleteOne DELETE /{resource} { id }
// The client is expected to unwrap to the response body (createApiClient does),
// so these resolve to { success, data, pagination?, combos? }.

export function makeCrud({ client, connections = {} }) {
  const url = (resource) => {
    const path = connections[resource]
    if (!path) {
      throw new Error(`[ui-kit] No connection for "${resource}". Add it to the connections map on <ModelKitProvider>.`)
    }
    return path
  }
  const api = () => {
    if (!client) throw new Error('[ui-kit] No axios client configured on <ModelKitProvider>.')
    return client
  }

  return {
    list: (resource, params = {}) => api().get(url(resource), { params }),
    load: (resource, id) => api().get(url(resource), { params: { id } }),
    save: (resource, { id, ...data } = {}) =>
      id != null ? api().put(url(resource), { id, ...data }) : api().post(url(resource), data),
    deleteOne: (resource, id) => api().delete(url(resource), { data: { id } }),
  }
}

// Classic REST with the id in the path, for backends that expect it:
//   <ModelKitProvider crud={restCrud({ client, connections })}>
export function restCrud({ client, connections = {} }) {
  const url = (resource) => connections[resource] ?? `/${resource}`
  return {
    list: (resource, params = {}) => client.get(url(resource), { params }),
    load: (resource, id) => client.get(`${url(resource)}/${id}`),
    save: (resource, { id, ...data } = {}) =>
      id != null ? client.put(`${url(resource)}/${id}`, data) : client.post(url(resource), data),
    deleteOne: (resource, id) => client.delete(`${url(resource)}/${id}`),
  }
}
