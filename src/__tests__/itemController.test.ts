import { Request, Response } from 'express';
import { createItem, getItems, getItem, updateItem, deleteItem } from '../controllers/itemController';
import Item from '../models/itemModel';

jest.mock('../models/itemModel');

const mockedItem = Item as unknown as jest.Mock & {
  find: jest.Mock;
  findOne: jest.Mock;
  findOneAndUpdate: jest.Mock;
  findOneAndDelete: jest.Mock;
};

describe('Item Controller', () => {
  let res: { json: jest.Mock; status: jest.Mock };
  const run = (handler: Function, req: Partial<Request>) => handler(req as Request, res as unknown as Response);

  beforeEach(() => {
    jest.resetAllMocks();
    res = { json: jest.fn(), status: jest.fn().mockReturnThis() };
  });

  describe('createItem', () => {
    const body = { name: 'Test Item', description: 'Test Description', price: 99.99 };

    it('powinien utworzyć przedmiot z kolejnym numerem id', async () => {
      const save = jest.fn().mockResolvedValue(undefined);
      mockedItem.findOne.mockReturnValue({ sort: jest.fn().mockResolvedValue({ id: 7 }) });
      mockedItem.mockImplementation((data) => ({ ...data, save }));

      await run(createItem, { body });

      expect(save).toHaveBeenCalledTimes(1);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ id: 8, ...body }));
    });

    it('powinien nadać id 1 pierwszemu przedmiotowi', async () => {
      mockedItem.findOne.mockReturnValue({ sort: jest.fn().mockResolvedValue(null) });
      mockedItem.mockImplementation((data) => ({ ...data, save: jest.fn() }));

      await run(createItem, { body });

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ id: 1 }));
    });

    it('powinien zwrócić 500 przy błędzie bazy', async () => {
      mockedItem.findOne.mockReturnValue({ sort: jest.fn().mockRejectedValue(new Error('db')) });

      await run(createItem, { body });

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  it('getItems powinien zwrócić listę przedmiotów', async () => {
    const items = [{ id: 1, name: 'Item 1' }, { id: 2, name: 'Item 2' }];
    mockedItem.find.mockReturnValue({ sort: jest.fn().mockResolvedValue(items) });

    await run(getItems, {});

    expect(res.json).toHaveBeenCalledWith(items);
  });

  it.each([
    ['getItem', getItem, 'findOne'],
    ['updateItem', updateItem, 'findOneAndUpdate'],
    ['deleteItem', deleteItem, 'findOneAndDelete']
  ] as const)('%s: istniejący przedmiot zwraca dane, brakujący 404', async (_name, handler, method) => {
    const req = { params: { id: '1' }, body: {} };
    mockedItem[method].mockResolvedValueOnce({ id: 1, name: 'Item 1' });
    await run(handler, req);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledTimes(1);

    mockedItem[method].mockResolvedValueOnce(null);
    await run(handler, req);
    expect(res.status).toHaveBeenCalledWith(404);
  });
});
