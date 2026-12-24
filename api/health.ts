interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => void;
}

export default function handler(_req: unknown, res: ServerlessResponse) {
  res.status(200).json({status: 'ok'});
}
